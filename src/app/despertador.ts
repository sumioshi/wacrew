import { execFile } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { logger } from '../logger.js';
import {
  anotar,
  CONFIG_DESPERTADOR,
  type ConfigDespertador,
  confirmar,
  decidir,
  descartar,
  type EstadoDespertador,
  novoEstado,
  textoDoDespertar,
} from './despertador-core.js';

/** Resultado de mandar o texto para a thread. */
export interface Envio {
  ok: boolean;
  erro?: string;
}

export interface DespertadorDeps {
  dataDir: string;
  /** Id da sessão da thread (session_...) no Claude Code Projects. */
  thread: string;
  /** Rótulo desta conta no texto (ex.: "business", "pessoal"). */
  conta: string;
  /** Entrega o texto na thread. Padrão: `claude -p <texto> --cloud <thread>`. */
  enviar(texto: string): Promise<Envio>;
  selfJid(): string | null;
  sendText(jid: string, text: string): Promise<void>;
  agora?: () => number;
  cfg?: ConfigDespertador;
}

const PASSO_MS = 15_000;
const CACHE_ALERTA_MS = 10_000;
/** Falha seguida: espera antes de tentar de novo (o texto não foi entregue). */
const ESPERA_FALHA_MS = 5 * 60_000;
const AVISO_FALHA_MS = 60 * 60_000;

/**
 * Plantão na nuvem: quando chega mensagem de cliente num chat com alerta ligado,
 * espera a rajada fechar e acorda a thread do plantão com a lista de chats. A
 * thread lê e responde pelo conector WACrew. Resposta do operador pelo celular
 * tira o chat da fila: a conversa é dele.
 */
export class Despertador {
  private readonly e: EstadoDespertador = novoEstado();
  private readonly cfg: ConfigDespertador;
  private readonly agora: () => number;
  private timer: ReturnType<typeof setInterval> | null = null;
  private rodando = false;
  private pausaAte = 0;
  private ultimoAvisoFalha = 0;
  private alertas: { lidoEm: number; chats: Set<string> } = { lidoEm: 0, chats: new Set() };

  constructor(private readonly deps: DespertadorDeps) {
    this.cfg = deps.cfg ?? CONFIG_DESPERTADOR;
    this.agora = deps.agora ?? Date.now;
  }

  start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.passo(), PASSO_MS);
    this.timer.unref?.();
    logger.info({ conta: this.deps.conta }, '⏰ Plantão na nuvem ligado.');
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private async chatsComAlerta(): Promise<Set<string>> {
    if (this.agora() - this.alertas.lidoEm < CACHE_ALERTA_MS) return this.alertas.chats;
    let chats = new Set<string>();
    try {
      const t = JSON.parse(await readFile(join(this.deps.dataDir, '.triage.json'), 'utf8')) as {
        alertar?: Record<string, unknown>;
      };
      chats = new Set(
        Object.entries(t.alertar ?? {})
          .filter(([, v]) => v === true)
          .map(([k]) => k),
      );
    } catch {
      // sem triagem ainda: nenhum chat em plantão
    }
    this.alertas = { lidoEm: this.agora(), chats };
    return chats;
  }

  /** Cada mensagem do fluxo (recebida ou própria). */
  async onMensagem(msg: {
    conversationSlug: string;
    groupName: string;
    isDirect: boolean;
    fromMe: boolean;
    origem?: string;
    ator?: string;
    timestamp: Date;
  }): Promise<void> {
    const slug = msg.conversationSlug;
    if (msg.fromMe) {
      // Operador respondeu (celular, WhatsApp Web ou painel): o chat é dele agora.
      const manual = msg.origem === 'celular' || msg.origem === 'web' || msg.ator === 'painel';
      if (manual && descartar(this.e, slug)) {
        logger.info({ slug }, '⏰ Plantão: operador respondeu, chat saiu da fila.');
      }
      return;
    }
    if (!(await this.chatsComAlerta()).has(slug)) return;
    anotar(this.e, {
      slug,
      nome: msg.groupName,
      grupo: !msg.isDirect,
      em: msg.timestamp.getTime(),
    });
  }

  /** Uma volta do relógio: acorda a thread se algum chat fechou a rajada. */
  async passo(): Promise<void> {
    if (this.rodando) return;
    const agora = this.agora();
    if (agora < this.pausaAte) return;
    const d = decidir(this.cfg, this.e, agora);
    if (d.acao !== 'acordar') return;
    this.rodando = true;
    try {
      const texto = textoDoDespertar(this.deps.conta, d.chats);
      const r = await this.deps.enviar(texto);
      if (r.ok) {
        confirmar(this.e, d.chats, this.agora());
        logger.info({ chats: d.chats.map((c) => c.slug) }, '⏰ Plantão: thread acordada.');
      } else {
        this.pausaAte = this.agora() + ESPERA_FALHA_MS;
        logger.warn({ erro: r.erro }, '⏰ Plantão: falha ao acordar a thread.');
        await this.avisarFalha(r.erro ?? 'erro desconhecido');
      }
    } finally {
      this.rodando = false;
    }
  }

  private async avisarFalha(erro: string): Promise<void> {
    const self = this.deps.selfJid();
    if (!self || this.agora() - this.ultimoAvisoFalha < AVISO_FALHA_MS) return;
    this.ultimoAvisoFalha = this.agora();
    await this.deps
      .sendText(
        self,
        `⏰ plantão na nuvem: não consegui acordar a thread do Claude (${erro.slice(0, 160)}). ` +
          'Tento de novo a cada 5 min; as mensagens seguem guardadas.',
      )
      .catch(() => {});
  }
}

/**
 * Entrega pelo CLI do Claude Code: `claude -p <texto> --cloud <thread>`, que põe a
 * mensagem na fila da thread e acorda a sessão. Autentica com o token de longa
 * duração do `claude setup-token` (CLAUDE_CODE_OAUTH_TOKEN), num HOME próprio
 * dentro do DATA_DIR.
 */
export function enviarPeloCli(p: { thread: string; token: string; dataDir: string; bin?: string }) {
  const home = join(p.dataDir, '.claude-plantao');
  return async (texto: string): Promise<Envio> => {
    await mkdir(home, { recursive: true }).catch(() => {});
    return new Promise((resolve) => {
      execFile(
        p.bin ?? 'claude',
        ['-p', texto, '--cloud', p.thread, '--output-format', 'json'],
        {
          timeout: 90_000,
          env: { ...process.env, HOME: home, CLAUDE_CODE_OAUTH_TOKEN: p.token },
          maxBuffer: 1024 * 1024,
        },
        (err, stdout, stderr) => {
          const saida = `${stdout ?? ''}`.trim().split('\n').pop() ?? '';
          try {
            const j = JSON.parse(saida) as { ok?: boolean; error?: string };
            if (j.ok) return resolve({ ok: true });
            return resolve({ ok: false, erro: j.error ?? saida });
          } catch {
            const msg =
              `${stderr ?? ''}`.trim() || err?.message || saida || 'sem resposta do claude';
            return resolve({ ok: false, erro: msg.split('\n')[0] });
          }
        },
      );
    });
  };
}
