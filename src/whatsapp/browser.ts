import { Browsers, type WABrowserDescription } from 'baileys';

export const DEFAULT_BROWSER_OS = 'Mac';
const DEFAULT_BROWSER = Browsers.macOS('Chrome');

const BROWSER_BY_OS: Record<string, WABrowserDescription> = {
  windows: Browsers.windows('Chrome'),
  mac: DEFAULT_BROWSER,
  linux: Browsers.ubuntu('Chrome'),
};

export function browserForOs(
  value: string | undefined,
  warn?: (raw: string) => void,
): WABrowserDescription {
  const os = value?.trim();
  const browser = os ? BROWSER_BY_OS[os.toLowerCase()] : undefined;
  if (browser) return browser;
  if (os) warn?.(os);
  return DEFAULT_BROWSER;
}
