import type { Metadata } from 'next';
import { COPY } from '@/lib/i18n';
import { localeFromHeaders } from '@/lib/i18n-server';
import { obterEstadoEscritorioImediato } from '@/lib/escritorio-estado';
import { EscritorioView } from './EscritorioView';

export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const t = COPY[await localeFromHeaders()];
  return { title: t.office.title };
}

export default function EscritorioPage() {
  const estado = obterEstadoEscritorioImediato();

  return (
    <EscritorioView
      clientesIniciais={estado.clientes}
      presencasIniciais={estado.presencas}
      autonomoInicial={estado.autonomo}
      notasIniciais={estado.notas}
    />
  );
}
