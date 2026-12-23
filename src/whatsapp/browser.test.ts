import { describe, expect, it, vi } from 'vitest';
import { Browsers } from 'baileys';
import { browserForOs, DEFAULT_BROWSER_OS } from './browser.js';

describe('browserForOs', () => {
  it('maps Windows to the Windows Chrome identity', () => {
    expect(browserForOs('Windows')).toEqual(Browsers.windows('Chrome'));
  });

  it('maps Mac to the macOS Chrome identity', () => {
    expect(browserForOs('Mac')).toEqual(Browsers.macOS('Chrome'));
  });

  it('maps Linux to the Ubuntu Chrome identity', () => {
    expect(browserForOs('Linux')).toEqual(Browsers.ubuntu('Chrome'));
  });

  it('falls back to Mac when unset without warning', () => {
    const warn = vi.fn();
    expect(browserForOs(undefined, warn)).toEqual(Browsers.macOS('Chrome'));
    expect(DEFAULT_BROWSER_OS).toBe('Mac');
    expect(warn).not.toHaveBeenCalled();
  });

  it('falls back to Mac and warns when the value is invalid', () => {
    const warn = vi.fn();
    expect(browserForOs('Solaris', warn)).toEqual(Browsers.macOS('Chrome'));
    expect(warn).toHaveBeenCalledWith('Solaris');
  });
});
