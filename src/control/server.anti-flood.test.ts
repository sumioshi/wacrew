import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AntiFlood } from '../app/anti-flood.js';
import type { WhatsAppGateway } from '../core/ports.js';
import { BaileysGateway } from '../whatsapp/gateway.js';
import { startControlServer } from './server.js';

const GRUPO = '120363000000000000@g.us';
const SELF = '5511000000000@s.whatsapp.net';
let dataDir: string;
let server: import('node:http').Server | null = null;

function gatewayFalso() {
  const enviados: Array<{ jid: string; text: string }> = [];
  const gw = {
    async checkNumber() {
      throw new Error('não usado');
    },
    async sendText(jid: string, text: string) {
      enviados.push({ jid, text });
    },
  } as unknown as WhatsAppGateway;
  return { gw, enviados };
}

async function subir(gw: WhatsAppGateway, anti: AntiFlood): Promise<string> {
  server = startControlServer(gw, 0, [], undefined, undefined, undefined, anti);
  await new Promise<void>((r) => server?.once('listening', () => r()));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

const enviar = (base: string, body: unknown) =>
  fetch(`${base}/send`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });

beforeEach(async () => {
  dataDir = await mkdtemp(join(tmpdir(), 'wac-antiflood-'));
});
afterEach(async () => {
  server?.close();
  server = null;
  await rm(dataDir, { recursive: true, force: true });
});

describe('anti-flood na API de controle', () => {
  it('recusa com 429, registra e bloqueia o chat depois de insistir', async () => {
    const { gw, enviados } = gatewayFalso();
    const anti = new AntiFlood({ dataDir, selfJid: () => SELF, sendText: gw.sendText.bind(gw) });
    const base = await subir(gw, anti);

    const primeiro = await enviar(base, { jid: GRUPO, text: 'oi pessoal' });
    expect(primeiro.status).toBe(200);

    const respostas: number[] = [];
    let ultimo: { error?: string; anti_flood?: { regra: string } } = {};
    for (let i = 0; i < 3; i++) {
      const r = await enviar(base, { jid: GRUPO, text: `resposta ${i}` });
      respostas.push(r.status);
      ultimo = (await r.json()) as typeof ultimo;
    }
    expect(respostas).toEqual([429, 429, 429]);
    expect(ultimo.error).toMatch(/^anti-flood \(intervalo\):.*Nada foi enviado\.$/);

    // 3 recusas: o chat fica bloqueado e o operador é avisado no self-chat.
    const bloqueado = (await (await enviar(base, { jid: GRUPO, text: 'mais uma' })).json()) as {
      anti_flood: { regra: string };
    };
    expect(bloqueado.anti_flood.regra).toBe('bloqueado');
    const aviso = enviados.find((e) => e.jid === SELF);
    expect(aviso?.text).toMatch(/libera 120363000000000000/);

    // Só a 1ª mensagem saiu para o grupo.
    expect(enviados.filter((e) => e.jid === GRUPO)).toHaveLength(1);

    const log = (await readFile(join(dataDir, '.anti-flood.jsonl'), 'utf8')).trim().split('\n');
    expect(log.length).toBeGreaterThanOrEqual(4);

    // "libera" no self-chat destrava.
    const resp = await anti.onMensagem({
      fromMe: true,
      isDirect: true,
      groupJid: SELF,
      text: 'libera 120363000000000000',
    });
    expect(resp).toMatch(/liberada/);
    expect(anti.bloqueados()).toHaveLength(0);
    await anti.flush();
  });

  it('o envio de pessoa pelo painel não entra no bloqueio da automação', async () => {
    const { gw } = gatewayFalso();
    const anti = new AntiFlood({ dataDir, selfJid: () => SELF, sendText: gw.sendText.bind(gw) });
    const base = await subir(gw, anti);
    for (let i = 0; i < 4; i++)
      await enviar(base, { jid: GRUPO, text: `x${i}`, ator: 'painel', usuario: 'ana' });
    expect(anti.bloqueados()).toHaveLength(0);
    await anti.flush();
  });

  it('cita pelo envio direto, contabiliza a citação e recusa alvo fora do chat', async () => {
    await writeFile(
      join(dataDir, 'anti-flood.json'),
      JSON.stringify({ grupo: { intervaloMin_s: 0, citacoesPorHora: 1 } }),
    );
    const gw = new BaileysGateway(join(dataDir, 'auth'), dataDir);
    const outraConversa = '120363000000000001@g.us';
    const citada = { key: { id: 'citada', remoteJid: GRUPO } };
    const sendMessage = vi.fn().mockResolvedValue(undefined);
    Object.assign(gw, {
      sock: { sendMessage },
      recebidasRecentes: new Map([
        [GRUPO, [citada]],
        [outraConversa, [{ key: { id: 'outra', remoteJid: outraConversa } }]],
      ]),
    });
    const anti = new AntiFlood({ dataDir, selfJid: () => null, sendText: gw.sendText.bind(gw) });
    const base = await subir(gw, anti);

    const ausente = await enviar(base, { jid: GRUPO, text: 'oi', citar: 'outra' });
    expect(ausente.status).toBe(400);
    expect(await ausente.json()).toMatchObject({ error: expect.stringContaining('deste chat') });
    expect(sendMessage).not.toHaveBeenCalled();

    const comCitacao = await enviar(base, { jid: GRUPO, text: 'resposta', citar: 'citada' });
    expect(comCitacao.status).toBe(200);
    expect(sendMessage).toHaveBeenCalledWith(GRUPO, { text: 'resposta' }, { quoted: citada });

    const limite = await enviar(base, { jid: GRUPO, text: 'outra resposta', citar: 'citada' });
    expect(limite.status).toBe(429);
    expect(await limite.json()).toMatchObject({ anti_flood: { regra: 'citacoes' } });
    expect(sendMessage).toHaveBeenCalledTimes(1);
    await anti.flush();
  });

  it('o estado sobrevive a um restart', async () => {
    const { gw } = gatewayFalso();
    const anti = new AntiFlood({ dataDir, selfJid: () => SELF, sendText: gw.sendText.bind(gw) });
    anti.registrar({ jid: GRUPO, regime: 'automacao', citou: false });
    await anti.flush();
    const depois = new AntiFlood({ dataDir, selfJid: () => SELF, sendText: gw.sendText.bind(gw) });
    expect(depois.verificar({ jid: GRUPO, regime: 'automacao' }).ok).toBe(false);
    await depois.flush();
  });
});
