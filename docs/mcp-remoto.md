# MCP remoto (conector do claude.ai)

Com o painel no ar (Railway, VPS, Docker), o WACrew também atende como servidor MCP
remoto em `https://<seu-painel>/mcp`. Serve para o conector personalizado do claude.ai
(inclusive no app do celular) e para qualquer cliente MCP com OAuth.

## Conectar

1. No claude.ai: Configurações → Conectores → **Adicionar conector personalizado**.
2. Cole `https://<seu-painel>/mcp` (o endereço completo aparece em Configurações →
   Apps de IA no painel, com botão de copiar).
3. O claude.ai abre a tela de autorização do painel. Entre com o login do dono, escolha
   **Só leitura** ou **Leitura e envio** e clique em Permitir.

Cada painel é um WhatsApp: para conectar duas contas, adicione dois conectores.

## Escopos

| Escopo | O que o app enxerga |
|---|---|
| Só leitura | listar e ler conversas, buscar, resumir, ver mídia, transcrever, estado da triagem, agenda (só ver) |
| Leitura e envio | todas as tools do MCP, incluindo responder, reagir, editar, mudar modo e agenda |

Envio pelo conector passa pelas mesmas travas do MCP local: revisão de texto, entrega com
latência humana e o [anti-flood](anti-flood.md).

## Desconectar

Configurações → Apps de IA → **Desconectar**. O acesso para na hora (o token e a
renovação deixam de valer).

## Como funciona

- O processo do MCP roda dentro do container em modo HTTP, só em `127.0.0.1`
  (`scripts/mcp-http.sh`, porta `WAC_MCP_HTTP_PORT`, padrão 4320). `WAC_MCP_HTTP=0` desliga.
- O painel expõe `/mcp`, valida o token e repassa a chamada com o escopo concedido.
- OAuth 2.1 no próprio painel: descoberta em `/.well-known/oauth-protected-resource` e
  `/.well-known/oauth-authorization-server`, registro dinâmico de cliente
  (`/api/oauth/register`), autorização com PKCE (`/oauth/authorize`, só o dono) e
  token com renovação (`/api/oauth/token`). Acesso dura 1 hora; renovação, 60 dias,
  girando a cada uso.
- O estado fica em `DATA_DIR/.oauth.json` (permissão 0600), só com hashes de código e token.
- Atrás de proxy, a URL pública vem de `x-forwarded-host`/`x-forwarded-proto`. Para fixar,
  defina `WAC_PUBLIC_URL`.
