import { COPY } from '@/lib/i18n';
import { localeFromHeaders } from '@/lib/i18n-server';
import { CenaLoaderEscritorio } from './components/CenaLoaderEscritorio';

export default async function LoadingEscritorio() {
  const t = COPY[await localeFromHeaders()];
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#11131d]">
      <CenaLoaderEscritorio
        progress={35}
        step={t.office.loadingOpeningStudio}
      />
    </div>
  );
}
