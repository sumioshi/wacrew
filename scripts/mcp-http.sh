#!/bin/sh
# MCP em modo HTTP dentro do container (só 127.0.0.1), exposto pelo painel em /mcp
# com OAuth (conector do claude.ai e afins). Reinicia sozinho se cair, sem derrubar
# coletor e painel. WAC_MCP_HTTP=0 desliga.
if [ "${WAC_MCP_HTTP:-1}" = "0" ]; then
  echo "[mcp] modo HTTP desligado (WAC_MCP_HTTP=0)"
  exec tail -f /dev/null
fi
export WAC_MCP_HTTP_PORT="${WAC_MCP_HTTP_PORT:-4320}"
unset WAC_MCP_REMOTE
while true; do
  node_modules/.bin/tsx web/mcp/server.ts
  echo "[mcp] processo saiu, reiniciando em 5 s"
  sleep 5
done
