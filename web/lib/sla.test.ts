import { describe, expect, it } from 'vitest';
import {
  SLA_MAX_IDADE_MS,
  aguardandoValido,
  buildSlaInfo,
  countByBand,
  getBand,
  relativeLabel,
} from './sla';

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe('getBand', () => {
  it('classifica as fronteiras de 59 min, 1 h, 4 h e 24 h', () => {
    expect(getBand(0)).toBe('fresh');
    expect(getBand(59 * MIN)).toBe('fresh');
    expect(getBand(HOUR - 1)).toBe('fresh');

    expect(getBand(HOUR)).toBe('mild');
    expect(getBand(4 * HOUR - 1)).toBe('mild');

    expect(getBand(4 * HOUR)).toBe('warm');
    expect(getBand(DAY - 1)).toBe('warm');

    expect(getBand(DAY)).toBe('hot');
    expect(getBand(48 * HOUR)).toBe('hot');
  });
});

describe('relativeLabel', () => {
  it('formata agora, minutos, horas, há 1 dia e há N dias', () => {
    expect(relativeLabel(0)).toBe('agora');
    expect(relativeLabel(59_999)).toBe('agora');

    expect(relativeLabel(MIN)).toBe('há 1min');
    expect(relativeLabel(59 * MIN)).toBe('há 59min');

    expect(relativeLabel(HOUR)).toBe('há 1h');
    expect(relativeLabel(4 * HOUR)).toBe('há 4h');
    expect(relativeLabel(23 * HOUR)).toBe('há 23h');

    expect(relativeLabel(DAY)).toBe('há 1 dia');
    expect(relativeLabel(47 * HOUR)).toBe('há 1 dia');

    expect(relativeLabel(2 * DAY)).toBe('há 2 dias');
    expect(relativeLabel(5 * DAY)).toBe('há 5 dias');
  });
});

describe('buildSlaInfo, countByBand e aguardandoValido', () => {
  it('calcula waitingMs não-negativo e agrega faixas', () => {
    const now = Date.parse('2026-12-07T12:00:00.000Z');
    const info = buildSlaInfo('2026-12-07T07:00:00.000Z', now);
    expect(info).toEqual({
      waitingSince: '2026-12-07T07:00:00.000Z',
      waitingMs: 5 * HOUR,
      band: 'warm',
      label: 'há 5h',
    });

    const future = buildSlaInfo('2026-12-07T13:00:00.000Z', now);
    expect(future.waitingMs).toBe(0);
    expect(future.band).toBe('fresh');
    expect(future.label).toBe('agora');

    expect(countByBand([{ band: 'fresh' }, { band: 'warm' }, { band: 'warm' }])).toEqual({
      fresh: 1,
      mild: 0,
      warm: 2,
      hot: 0,
    });

    expect(aguardandoValido(SLA_MAX_IDADE_MS)).toBe(true);
    expect(aguardandoValido(SLA_MAX_IDADE_MS + 1)).toBe(false);
  });
});
