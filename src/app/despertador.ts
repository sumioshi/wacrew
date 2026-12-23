import { copyForCollector } from '../i18n/index.js';
import { readFile } from 'node:fs/promises';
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
  /** Rótulo desta conta no texto (ex.: "business", "pessoal"). */
  conta: string;
  /** Entrega o aviso (padrão: disparo da tarefa agendada por API). */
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
 * espera a rajada fechar e dispara a tarefa agendada do plantão com a lista de
 * chats. A sessão lê e responde pelo conector WACrew. Resposta do operador pelo celular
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
    logger.info({ conta: this.deps.conta }, copyForCollector().collector.cloudShiftOn);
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
        logger.info({ slug }, copyForCollector().collector.cloudShiftOperatorReplied);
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
        logger.info({ chats: d.chats.map((c) => c.slug) }, copyForCollector().collector.cloudShiftTaskTriggered);
      } else {
        this.pausaAte = this.agora() + ESPERA_FALHA_MS;
        logger.warn({ erro: r.erro }, copyForCollector().collector.cloudShiftTaskFailed);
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
        `⏰ plantão na nuvem: não consegui disparar a tarefa do Claude (${erro.slice(0, 160)}). ` +
          'Tento de novo a cada 5 min; as mensagens seguem guardadas.',
      )
      .catch(() => {});
  }
}

/**
 * Entrega pela API de tarefas agendadas do Claude Code: `POST /fire` com o token
 * da própria tarefa (gerado no claude.ai, vale só para ela). O texto chega na
 * sessão dentro do bloco `routine-fire-payload`, marcado como dado.
 */
export function enviarPelaTarefa(p: {
  tarefa: string;
  token: string;
  fetch?: typeof globalThis.fetch;
}) {
  const url = `https://api.anthropic.com/v1/claude_code/routines/${encodeURIComponent(p.tarefa)}/fire`;
  const f = p.fetch ?? globalThis.fetch;
  return async (texto: string): Promise<Envio> => {
    try {
      const r = await f(url, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${p.token}`,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ text: texto }),
        signal: AbortSignal.timeout(30_000),
      });
      if (r.ok) return { ok: true };
      const corpo = (await r.text().catch(() => '')).slice(0, 200);
      return { ok: false, erro: `HTTP ${r.status} ${corpo}`.trim() };
    } catch (err) {
      return { ok: false, erro: err instanceof Error ? err.message : String(err) };
    }
  };
}
