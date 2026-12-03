const ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";

export function modeloDeRevisao(): string {
  return process.env.WAC_POSTURA_MODEL ?? "google/gemini-3.8-flash";
}

export async function consultarOpenRouter(
  corpo: object,
  { chave, titulo, timeoutMs, fetchFn = fetch }:
    { chave: string; titulo: string; timeoutMs: number; fetchFn?: typeof fetch },
): Promise<unknown> {
  const res = await fetchFn(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json", "X-Title": titulo },
    body: JSON.stringify(corpo),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const texto = await res.text();
  if (!res.ok) throw new Error(`OpenRouter HTTP ${res.status}: ${texto.slice(0, 160)}`);
  const conteudo = JSON.parse(texto)?.choices?.[0]?.message?.content ?? "";
  return JSON.parse(String(conteudo).replace(/^```(?:json)?\s*|\s*```$/g, ""));
}
