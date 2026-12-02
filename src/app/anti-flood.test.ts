import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AntiFlood } from './anti-flood';

const GRUPO = '120363000000000000@g.us';
const HORA = 60 * 60_000;

describe('AntiFlood: expiração do bloqueio', () => {
  let dir: string;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'wac-anti-flood-'));
  });
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  const criar = () =>
    new AntiFlood({ dataDir: dir, selfJid: () => null, sendText: async () => {} });

  const salvar = (desde: number) =>
    writeFile(
      join(dir, '.anti-flood-estado.json'),
      JSON.stringify({
        envios: [],
        recusas: {},
        bloqueios: { [GRUPO]: { desde, slug: 'cliente' } },
      }),
    );

  it('bloqueio mais velho que o prazo cai sozinho', async () => {
    await salvar(Date.now() - 13 * HORA);
    const a = criar();
    expect(a.bloqueados()).toHaveLength(0);
    expect(a.verificar({ jid: GRUPO, regime: 'automacao' }).ok).toBe(true);
    await a.flush();
  });

  it('bloqueio recente continua até o operador liberar', async () => {
    await salvar(Date.now() - HORA);
    const a = criar();
    const d = a.verificar({ jid: GRUPO, regime: 'automacao' });
    expect(!d.ok && d.regra).toBe('bloqueado');
    await a.flush();
  });

  it('expira_h 0 deixa o bloqueio só com o operador', async () => {
    await salvar(Date.now() - 48 * HORA);
    await writeFile(join(dir, 'anti-flood.json'), JSON.stringify({ bloqueio: { expira_h: 0 } }));
    const a = criar();
    expect(a.bloqueados()).toHaveLength(1);
    await a.flush();
  });
});
