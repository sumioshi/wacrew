import { COPY, type Locale } from './i18n';

const HORA_BRT = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hourCycle: 'h23' });

/** Saudação do login pela hora de Brasília, seja qual for o fuso do servidor. */
export function saudacaoDoMomento(agora: Date, locale: Locale = 'pt-BR'): string {
  const t = COPY[locale].login;
  const hora = Number(HORA_BRT.format(agora));
  if (hora >= 5 && hora < 12) return t.greetingMorning;
  if (hora >= 12 && hora < 18) return t.greetingAfternoon;
  return t.greetingEvening;
}

/** Mensagem de erro do login como frase: maiúscula no começo e ponto no fim. */
export function textoDoErro(erro: string | null | undefined, locale: Locale = 'pt-BR'): string {
  const parsed = erro?.trim();
  if (!parsed) return COPY[locale].login.defaultError;
  const frase = parsed.charAt(0).toUpperCase() + parsed.slice(1);
  return /[.!?]$/.test(frase) ? frase : `${frase}.`;
}

/** "nome@gmail.com" vira "no••@gmail.com" para mostrar na tela para onde o código foi. */
export function mascararEmail(email: string): string {
  const [local = '', dominio = ''] = email.split('@');
  const visivel = local.length <= 2 ? 1 : 2;
  return `${local.slice(0, visivel)}${'•'.repeat(Math.max(1, local.length - visivel))}@${dominio}`;
}

type ChaveLogin = keyof typeof COPY['pt-BR']['login'];

const ERROS_DA_VOLTA = {
  google_cancelado: 'googleCanceled',
  google_sem_acesso: 'googleNoAccess',
  google_falhou: 'googleFailed',
  google_indisponivel: 'googleUnavailable',
} as const satisfies Record<string, ChaveLogin>;

const ERROS_DA_API = {
  'pedido recusado': 'errRequestRefused',
  'corpo inválido': 'errInvalidBody',
  'usuário ou senha incorretos': 'errInvalidCredentials',
  'a entrada por código não está configurada neste painel': 'errCodeNotConfigured',
  'digite um e-mail válido': 'errInvalidEmail',
  'não foi possível mandar o e-mail agora; tente de novo': 'errEmailSendFailed',
  'código incorreto ou vencido; confira o e-mail ou peça um novo': 'errCodeInvalid',
  'muitas tentativas erradas; entre com o Google ou com a senha, ou tente de novo amanhã': 'errCodeBlocked',
  'muitas tentativas erradas com esse e-mail; entre com o Google ou com a senha, ou tente de novo amanhã': 'errCodeBlockedEmail',
  'muitos códigos pedidos; espere alguns minutos e tente de novo': 'errTooManyCodes',
} as const satisfies Record<string, ChaveLogin>;

/** Traduz mensagens de erro que vêm do backend de login em português. */
export function localizarErroDaApi(erro: string | null | undefined, locale: Locale = 'pt-BR'): string {
  const chave = erro?.trim().toLowerCase();
  const traduzida = chave && Object.hasOwn(ERROS_DA_API, chave)
    ? COPY[locale].login[ERROS_DA_API[chave as keyof typeof ERROS_DA_API]]
    : erro;
  return textoDoErro(traduzida, locale);
}

/** Frase para o ?erro= com que a volta do Google cai no login; código desconhecido não mostra nada. */
export function erroDaVolta(codigo: string | undefined, locale: Locale = 'pt-BR'): string | null {
  const chave = codigo && Object.hasOwn(ERROS_DA_VOLTA, codigo)
    ? ERROS_DA_VOLTA[codigo as keyof typeof ERROS_DA_VOLTA]
    : null;
  return chave ? COPY[locale].login[chave] : null;
}
