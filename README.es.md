<p align="center"><img src="docs/assets/wacrew-mark.svg" alt="WACrew" width="96"></p>

<h1 align="center">WACrew</h1>

<p align="center">
  <b>Una IA que responde tu WhatsApp con tu propia voz, para que los clientes hablen contigo y no con un bot.</b><br>
  Ordena cada grupo y cada chat por quién lleva más tiempo esperando, escribe con tu puntuación y tu ritmo<br>
  y entrega los mensajes a ritmo humano. Apruebas cada respuesta o dejas un chat en automático.<br>
  Código abierto, autoalojado y con un servidor MCP para que Claude Code, Cursor o Codex también puedan trabajar los chats.
</p>

<p align="center">
  <a href="https://railway.com/deploy/wacrew?referralCode=8ZIi5q&utm_medium=integration&utm_source=template&utm_campaign=readme"><img alt="Deploy on Railway" src="https://railway.com/button.svg" height="32"></a>
  <a href="https://www.hostinger.com/vps-hosting?REFERRALCODE=ORISHODIRBUH"><img alt="Deploy on Hostinger" src="docs/assets/deploy-hostinger-en.svg" height="32"></a>
  <br><sub>Un clic en Railway, un VPS con 20 % de descuento en Hostinger (enlaces de referido que ayudan a financiar el proyecto) o <a href="#inicio-rápido">córrelo en tu máquina</a>.</sub>
</p>

<p align="center">
  <a href="./LICENSE"><img alt="License: Apache 2.0" src="https://img.shields.io/badge/license-Apache_2.0-blue.svg" height="20"></a>
  <a href="https://nodejs.org"><img alt="Node 20+" src="https://img.shields.io/badge/node-%E2%89%A520-43853d.svg" height="20"></a>
  <a href="https://github.com/WhiskeySockets/Baileys"><img alt="Built with Baileys" src="https://img.shields.io/badge/built%20with-Baileys-25D366.svg" height="20"></a>
  <a href="https://github.com/sponsors/sumioshi"><img alt="Sponsor" src="https://img.shields.io/github/sponsors/sumioshi?label=Sponsor&logo=githubsponsors&color=ea4aaa" height="20"></a>
  <a href="https://modelcontextprotocol.io"><img alt="MCP server" src="https://img.shields.io/badge/MCP-37%20tools-6366f1.svg" height="20"></a>
  <a href="https://www.npmjs.com/package/wacrew-mcp"><img alt="npm" src="https://img.shields.io/npm/v/wacrew-mcp.svg?label=npm" height="20"></a>
  <a href="https://glama.ai/mcp/servers/sumioshi/wacrew"><img alt="Glama score" src="https://glama.ai/mcp/servers/sumioshi/wacrew/badges/score.svg" height="20"></a>
</p>

<p align="center">
  <a href="https://m8ven.ai/mcp/sumioshi-wacrew-nirsqy?s=readme"><img alt="M8ven Score" src="https://m8ven.ai/badge/mcp/sumioshi-wacrew-nirsqy" height="20"></a>
</p>

<p align="center"><a href="https://vibehub.academy/"><img alt="Supported by Vibehub Academy" src="docs/assets/apoio-vibehub-en.svg" height="32"></a></p>

<p align="center"><a href="https://wacrew.com.br">wacrew.com.br</a> · <a href="./README.md">Read in English</a> · <a href="./README.pt-BR.md">Leia em português</a> · ⭐ <b>Si WACrew te sirve, una estrella ayuda a que otros lo encuentren.</b></p>

<p align="center"><img src="docs/screenshots/demo-auto.gif" width="551" alt="La IA escribe un borrador de respuesta; al activar AUTO, escribe y responde sola"></p>

<p align="center"><a href="https://wacrew.com.br/en/#video"><img src="docs/assets/vsl-en.jpg" width="640" alt="Mira el video de 55 segundos: del caos de WhatsApp a cada cliente respondido"></a><br><sub>▶ Mira el video de 55 segundos</sub></p>

> Esta es una traducción del [README en inglés](./README.md), que es el que manda si algo no coincide.

## Por qué

Si vendes o entregas trabajo por WhatsApp, conoces la escena: cuarenta grupos de clientes, una nota de voz de cuatro minutos en medio de un hilo, la captura del error perdida entre los mensajes y el cliente que escribió hace tres días sin que nadie lo viera.

Un chatbot no arregla eso. Las respuestas enlatadas se leen como de robot, los clientes lo notan y la relación se enfría. WACrew funciona de otra manera:

- **Nadie se queda esperando.** Cada grupo y cada chat entran a una sola cola, primero el que más lleva esperando, con las notas de voz ya transcritas.
- **Suena como tú.** Las respuestas siguen tu puntuación, tus saludos y tu ritmo, medidos sobre tus propios mensajes, y pasan una revisión que frena las marcas de robot antes de que salgan.
- **Se mueve como una persona.** Confirmación de lectura, "escribiendo…", pausas entre burbujas, y se detiene si el cliente vuelve a escribir o si respondes desde tu teléfono.
- **Tú sigues al mando.** El modo Confirmar viene por defecto: nada sale sin tu visto bueno. Si un cliente pregunta si es una IA, no miente; se detiene y te devuelve el chat.

![Una conversación con un cliente en WACrew: respuestas de la IA entregadas en burbujas, con el contrato, las personas y las notas del cliente al lado](docs/screenshots/caixa-conversa.webp)

**El motor que hace que se lea como una persona:**

| 2 | 25+ | 60 | ~30 s |
|:---:|:---:|:---:|:---:|
| skills de escritura: tu voz y el trato con el cliente | reglas en código que frenan las marcas de robot | mensajes del historial que lee antes de responder | mediana hasta que empieza a escribir en un chat activo |

## Qué hace

**Nadie se queda esperando.** Cada grupo y cada chat directo caen en una sola cola ordenada por tiempo de espera. El grupo de un cliente y sus chats privados aparecen juntos, los mensajes seguidos se agrupan en un solo bloque y las notas de voz llegan transcritas.

**Escribe como tú y entrega como una persona.** La IA lee el historial y escribe con tu puntuación, tus saludos y tu ritmo, medidos sobre tus propios mensajes anteriores. Antes de que salga algo, una revisión determinista frena los clichés de robot, las disculpas repetidas y las burbujas duplicadas (la parte genérica también existe como librería aparte, [botsmell](https://github.com/sumioshi/botsmell)). La entrega viene con confirmación de lectura, indicador de "escribiendo…" y pausas, y se detiene sola si el cliente vuelve a escribir o si respondes desde tu teléfono.

**Tú mantienes el control.** En el modo *Confirmar* (el que viene por defecto) no se envía nada sin tu visto bueno. El modo *Autónomo* se activa chat por chat. Cada mensaje guarda quién lo escribió: tú desde el teléfono, tú desde el panel, alguien del equipo o la IA.

| | |
|---|---|
| ![Vista Hoy: quién está esperando, actividad de la IA, señales y la agenda del día](docs/screenshots/hoje.webp) **Hoy.** Quién está esperando y hace cuánto, qué está haciendo la IA, las señales y la agenda del día. | ![Oficina 2D en pixel art con un escritorio por proyecto de cliente](docs/screenshots/escritorio.webp) **Oficina 2D.** Un escritorio por proyecto. Cuando un cliente escribe, el escritorio se pone rojo enseguida, con sonido. |
| ![Dashboard con volumen de mensajes, tiempo de primera respuesta y quién respondió](docs/screenshots/dashboard.webp) **Dashboard.** Volumen, tiempo de primera respuesta, quién respondió, clientes más activos y entregas por mes. | ![Tablero kanban de clientes con tiempo de espera, etiquetas y último mensaje](docs/screenshots/clientes-quadro.webp) **Clientes.** Vista de tabla y de tablero con contrato, entregas y tiempo de espera por cliente. |
| ![Ficha del cliente con el agente de código trabajando en el repositorio del proyecto](docs/screenshots/ficha-agente-orca.webp) **Puente con agentes (opcional).** Si usas [Orca](https://onorca.dev), la ficha del cliente muestra al agente de código trabajando en el repositorio de ese proyecto y te deja enviarle comandos. | ![Vista semanal de Google Calendar dentro del panel](docs/screenshots/agenda.webp) **Agenda.** Tu Google Calendar dentro del panel, editable por ti o por la IA. |

Más pantallas en [`docs/screenshots/`](docs/screenshots): organigrama, acceso del equipo, notificaciones, enlaces de proyecto, ajustes y la paleta de comandos.

## Cómo funciona

```
                          ┌────────────────────────────┐
  WhatsApp ─► collector ─►│  data/<chat>/              │◄─► web panel (Next.js, :3000)
  (Baileys)   (daemon)    │  messages.jsonl + media    │
                          │  transcripts, notes, state │◄─► MCP server (your coding agent)
                          └─────────────┬──────────────┘
                     transcriber (MLX on Apple Silicon, or an API)
```

- **Recolector** (`src/`): un daemon de Baileys (WhatsApp Web multidispositivo, sin navegador). Baileys queda aislado detrás de puertos y adaptadores en `src/whatsapp/`. Escribe cada mensaje, reacción y archivo multimedia en `data/<chat>/` y maneja la cola de entrega que envía las respuestas a ritmo humano.
- **Panel** (`web/`): Next.js 16 + React 19. Bandeja de entrada, vista de conversación, clientes, dashboard, agenda, equipo, oficina 2D y ajustes. Actualizaciones en vivo por SSE.
- **Servidor MCP** (`web/mcp/server.ts`): 37 herramientas sobre los mismos datos, para Claude Code, Codex, Antigravity, Gemini CLI, Qwen Code o cualquier cliente MCP.
- **Transcriptor** (`transcriber/`): Whisper large-v3 con MLX, que se carga cuando hace falta y se libera cuando está quieto. Fuera de un Mac, define `TRANSCRIBE_BACKEND=openrouter`.
- **Local o en la nube.** Corre todo en tu máquina, o despliega el recolector y el panel 24/7 con el `Dockerfile` incluido (viene un `railway.json`). El MCP local puede leer directo del panel en la nube (`WAC_MCP_REMOTE=1`) y descargar los archivos multimedia cuando se necesitan.

## Inicio rápido

Requisitos: Node.js 20+, `ffmpeg` y una cuenta de WhatsApp para vincular. La transcripción local necesita Apple Silicon (`uv tool install mlx-whisper`).

```bash
git clone https://github.com/sumioshi/wacrew && cd wacrew
npm install && npm --prefix web install
cp .mcp.json.example .mcp.json
npm run dev          # collector + panel + transcriber + notifier
```

Abre `http://localhost:3000/config`, escanea el código QR (WhatsApp › Dispositivos vinculados › Vincular un dispositivo), elige los grupos que quieres seguir y marca quién es de tu equipo. La sesión queda guardada en `auth/` y se reconecta sola.

**Córrelo 24/7 en un VPS.** WACrew solo registra lo que llega mientras está corriendo: si tu computador está apagado, los mensajes de ese rato nunca llegan al historial ni a la cola. El repositorio trae un `docker-compose.yml` con un volumen persistente para la sesión de WhatsApp y los datos:

```bash
cp .env.example .env   # set PANEL_USER and PANEL_PASS
docker compose up -d
```

**Sin compose.** La misma imagen corre con Docker solo. El volumen con nombre conserva la sesión de WhatsApp y los datos cuando se vuelve a crear el contenedor:

```bash
docker run -d --name wacrew --restart unless-stopped \
  -p 3000:3000 \
  -v wacrew-data:/data \
  -e NODE_ENV=production -e PORT=3000 \
  -e AUTH_DIR=/data/auth -e DATA_DIR=/data/data \
  -e WAC_DATA_DIR=/data/data \
  -e GROUPS_CONFIG=/data/groups.config.json \
  -e WAC_GROUPS_CONFIG=/data/groups.config.json \
  -e PANEL_USER=admin -e PANEL_PASS='change-this-password' \
  ghcr.io/sumioshi/wacrew:latest
```

Después abre `http://localhost:3000/config` para escanear el código QR.

<a href="https://www.hostinger.com/vps-hosting?REFERRALCODE=ORISHODIRBUH"><img alt="Deploy on Hostinger" src="docs/assets/deploy-hostinger-en.svg" height="32"></a> <a href="https://railway.com/deploy/wacrew?referralCode=8ZIi5q&utm_medium=integration&utm_source=template&utm_campaign=generic"><img alt="Deploy on Railway" src="https://railway.com/button.svg" height="32"></a>

<sub>Enlaces de referido: tú recibes un descuento o créditos, y el proyecto gana una comisión que ayuda a mantenerlo. En Railway la plantilla te arma el volumen, el inicio de sesión y una contraseña generada.</sub>

**Otras nubes.** Corre la imagen ya compilada `ghcr.io/sumioshi/wacrew` o compila el `Dockerfile` en cualquier servidor con un volumen en `/data`. Define `PANEL_USER` y `PANEL_PASS` para proteger el panel con inicio de sesión; sin ellos el panel queda abierto, y eso solo está bien en localhost.

## Herramientas MCP

El servidor queda registrado en `.mcp.json` (a nivel de proyecto). Claude Code y Qwen Code lo leen y piden aprobación la primera vez que se usa.

**En claude.ai (sin instalar nada).** Con el panel en línea, agrégalo como conector personalizado: Configuración → Conectores → Agregar conector personalizado, pega `https://tu-panel.ejemplo.com/mcp` e inicia sesión con el usuario del panel. Eliges solo lectura o lectura y envío; las apps conectadas aparecen (y se desconectan) en Configuración → Apps de IA del panel. Funciona también en la app de Claude en el celular. Detalles en [docs/mcp-remoto.md](./docs/mcp-remoto.md).

**Desde npm, sin clonar.** Con el panel corriendo en un VPS, agrega el MCP a cualquier cliente con [`wacrew-mcp`](./packages/mcp):

```bash
claude mcp add wacrew -e WAC_CLOUD_URL=https://your-panel.example.com \
  -e WAC_CLOUD_USER=admin -e WAC_CLOUD_PASS=change-me -- npx -y wacrew-mcp
```

**Plugin de Antigravity.** El repositorio también es un plugin de Antigravity, con el MCP y las skills (`plantao`, `autonomo`, `link-whatsapp`, `comunicacao-cliente`):

```bash
agy plugin install https://github.com/sumioshi/wacrew
```

Se instala apagado. Abre `/plugin` (o Customizations en el editor), activa WACrew y llena la URL del panel, el usuario y la contraseña; las demás cuentas van en el campo de la URL después de un espacio, como se muestra abajo. Para agregar solo el MCP, las opciones van antes del nombre:

```bash
agy mcp add -e WAC_CLOUD_URL=https://your-panel.example.com \
  -e WAC_CLOUD_USER=admin -e WAC_CLOUD_PASS=change-me wacrew npx -y wacrew-mcp
```

**Más de un WhatsApp.** Un servidor puede hablar con varios paneles. Agrega los demás en `WAC_CONTAS` como `nombre=https://usuario:contraseña@dirección`, separados por espacios (o ponlos después de la dirección principal en `WAC_CLOUD_URL`). Así, cada herramienta recibe un parámetro opcional `conta` y el agente escoge la cuenta en cada llamada. `WAC_CONTA_NOME` le pone nombre a la cuenta por defecto:

```bash
claude mcp add wacrew -e WAC_CLOUD_URL=https://work.example.com \
  -e WAC_CLOUD_USER=admin -e WAC_CLOUD_PASS=change-me -e WAC_CONTA_NOME=work \
  -e WAC_CONTAS="personal=https://admin:other-pass@personal.example.com" -- npx -y wacrew-mcp
```

| Área | Herramientas |
|---|---|
| Leer | `listar_grupos`, `ler_mensagens`, `buscar`, `listar_contatos`, `caixa_de_entrada`, `novidades`, `resumo_do_dia`, `ler_notas`, `estado_triagem` |
| Multimedia | `transcrever`, `ver_imagem`, `ver_video`, `assistir_video`, `ler_documento` |
| Responder | `preparar_resposta`, `revisar_texto`, `responder`, `responder_midia`, `editar_mensagem`, `reagir`, `status_envio`, `cancelar_envio`, `gerar_voz` |
| Clasificación y CRM | `marcar_resolvido`, `silenciar_grupo`, `anotar`, `etiquetar`, `alertar_chat`, `definir_modo`, `definir_contrato`, `registrar_feature`, `dashboard`, `editar_perfil` |
| Agenda | `agenda_ver`, `agenda_marcar`, `agenda_editar`, `agenda_apagar` |

Lo más destacado:

- `buscar` también encuentra texto **dentro de las transcripciones**.
- `ver_imagem` y `ver_video` le pasan el archivo al modelo, lo que sirve mucho para las capturas de errores. `assistir_video` hace que un modelo de Gemini vea un video con su audio, adjunto o desde un enlace.
- `responder` devuelve un **tiquete**. El mensaje sale después a ritmo humano: segundos en un chat activo, de minutos a horas en uno frío. El tiquete se interrumpe si el cliente escribe o si respondes a mano. `status_envio` lo sigue y `cancelar_envio` lo cancela.
- `gerar_voz` mide cómo escribes a partir de los mensajes que tecleaste tú mismo (lo que envió la automatización queda fuera) y devuelve una skill de voz lista para tu agente, separada en trabajo y personal.
- `preparar_resposta` devuelve tu estilo reciente y lo que el cliente dejó pendiente. Pásale 2 o 3 `candidatos` a `responder` y se envía el que menos se sale de tu forma de escribir.

Los nombres de las herramientas están en portugués porque el proyecto nació en Brasil. Las descripciones son claras para cualquier modelo, pero si escribes los prompts en español, aquí está lo que significa cada nombre.

<details>
<summary><strong>Las 37 herramientas, con su significado en español y cuándo usarlas</strong></summary>

| Herramienta | En español | Cuándo usarla |
|---|---|---|
| `listar_grupos` | listar grupos | Empieza aquí: lista cada chat recolectado (grupos y chats directos) y el `slug` que reciben las demás herramientas. |
| `ler_mensagens` | leer mensajes | Leer el historial de un chat, texto más las transcripciones ya hechas; filtra por fecha y límite. |
| `buscar` | buscar | Encontrar un término en los mensajes y las transcripciones. |
| `transcrever` | transcribir | Transcribir un audio o video por `mediaPath` o `id`, o un lote de hasta 8 pendientes; reutiliza la caché. |
| `resumo_do_dia` | resumen del día | Traer todos los mensajes de un chat en un día dado para que puedas resumirlo. |
| `ver_imagem` | ver imagen | Pasarle una imagen real (captura, sticker) al modelo. |
| `ver_video` | ver video | Sacar algunos cuadros fijos de un video o GIF, sin audio y sin costo. |
| `assistir_video` | mirar video | Hacer que Gemini vea el video completo con audio y cuente lo que se muestra y se dice, con marcas de tiempo. |
| `ler_documento` | leer documento | Leer el texto de un documento que envió un cliente (PDF, .docx, .txt, .csv). |
| `listar_contatos` | listar contactos | Saber quién es quién: nombre, rol (yo/equipo/cliente), el jid del chat directo y su slug. Pasa siempre `busca`. |
| `preparar_resposta` | preparar respuesta | Paso 1 para enviar: llámala antes de escribir nada; devuelve el estilo reciente y lo que el cliente dejó pendiente. |
| `revisar_texto` | revisar texto | Paso 2: revisa un borrador ya escrito sin enviarlo. |
| `responder` | responder | Enviar texto a un grupo o a un chat directo; devuelve un tiquete y el mensaje sale a ritmo humano. |
| `responder_midia` | responder con multimedia | Enviar un archivo: imagen con texto, documento/PDF, nota de voz o video. |
| `cancelar_envio` | cancelar envío | Cancelar una entrega programada o en curso; las burbujas que ya salieron se quedan. |
| `status_envio` | estado del envío | Revisar el estado de una entrega, por chat o por tiquete. |
| `editar_mensagem` | editar mensaje | Editar un mensaje que ya enviaste tú o la automatización. |
| `reagir` | reaccionar | Reaccionar a un mensaje con un emoji. |
| `editar_perfil` | editar perfil | Cambiar el perfil de WhatsApp del operador: nombre, info/estado y/o foto. |
| `marcar_resolvido` | marcar resuelto | Sacar un chat de la cola de pendientes hasta un momento dado; un mensaje posterior del cliente lo vuelve a poner. |
| `silenciar_grupo` | silenciar grupo | Silenciar o quitar el silencio de un chat: los mensajes se siguen recolectando, pero sale de la cola y deja de avisar. |
| `anotar` | anotar | Escribir la nota libre de mini-CRM de un chat, reemplazando toda la nota anterior. |
| `ler_notas` | leer notas | Leer las notas guardadas con `anotar`. |
| `alertar_chat` | alertar chat | Activar o desactivar la notificación del Mac para la persona cuando un cliente escribe en un chat. |
| `definir_modo` | definir modo | Poner un chat en autónomo (la IA envía sin preguntar) o en confirmar (por defecto: espera tu visto bueno). |
| `novidades` | novedades | Traer los mensajes nuevos de los chats marcados para alerta desde la última revisión, y marcarlos como vistos. |
| `etiquetar` | etiquetar | Poner las etiquetas de un chat (empresa/contrato/personal). |
| `definir_contrato` | definir contrato | Definir el estado comercial de un chat: estado, inicio/fin, valor mensual y nota. |
| `registrar_feature` | registrar función | Registrar una función entregada a un cliente. |
| `dashboard` | dashboard | Vista de negocio por cliente: actividad, contrato, entregas y señales de alerta. |
| `caixa_de_entrada` | bandeja de entrada | Quién está esperando respuesta, y en qué proyecto, en todos los chats recolectados. |
| `estado_triagem` | estado de la clasificación | Estado completo de la clasificación: resueltos, silenciados, notas, última vez visto, copiloto, alerta, autonomía, etiquetas, agente y ejecutor. |
| `agenda_ver` | ver agenda | Leer el Google Calendar del operador en un rango de fechas (por defecto hoy más 7 días). |
| `agenda_marcar` | crear evento | Crear un evento en Google Calendar. |
| `agenda_editar` | editar evento | Cambiar un evento; solo los campos que pases. |
| `agenda_apagar` | borrar evento | Borrar un evento de Google Calendar. |
| `gerar_voz` | generar voz | Medir cómo escribe el operador y devolver una skill de voz lista, separada en trabajo y personal. |

</details>

## Configuración

Todo tiene un valor por defecto. Copia `.env.example` a `.env` y ajusta lo que necesites.

| Variable | Qué hace |
|---|---|
| `PANEL_USER`, `PANEL_PASS` | Inicio de sesión del panel. Obligatorio cuando el panel se puede abrir desde internet. |
| `OPENROUTER_API_KEY` | Revisión de postura antes de enviar, ver videos y transcripción por API. |
| `COPILOT_PROVIDER`, `ANTHROPIC_API_KEY`, `COPILOT_OPENAI_API_KEY` | El copiloto dentro del panel (Anthropic o cualquier API compatible con OpenAI). |
| `TRANSCRIBE_BACKEND` | `mlx` (local, por defecto en un Mac) u `openrouter`. |
| `WAC_MCP_REMOTE`, `WAC_CLOUD_URL`, `WAC_CLOUD_USER`, `WAC_CLOUD_PASS` | Apuntar el MCP local y la sincronización a tu panel en la nube. |
| `WAC_NOME_OPERADOR`, `WAC_SKILL_VOZ` | Tu nombre y la skill de voz que carga la IA antes de escribir. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Agenda e inicio de sesión con Google. |
| `CONTROL_TOKEN` | Token bearer para la API de control externa. |
| `DATA_DIR`, `AUTH_DIR`, `LOG_LEVEL` | Dónde viven los datos y la sesión, y cuánto detalle tiene el log. |

También hay una API REST pública documentada en [`docs/api-v1.md`](docs/api-v1.md).

## Qué se guarda

```
data/<chat>/
  messages.jsonl     one line per message (the AI's "database")
  reactions.jsonl    emoji reactions
  log.md             the same conversation, human-readable
  audio/ video/ image/ document/ transcripts/
```

`data/`, `auth/`, `.env` y `groups.config.json` están en el `.gitignore`. Nunca los subas al repositorio.

## Lee esto antes de usarlo

- **Esta no es la API oficial de WhatsApp.** WACrew se vincula a tu cuenta como un dispositivo más, por medio de Baileys. Está hecho para responderle a gente que ya habla contigo. Los envíos masivos y los mensajes en frío pueden hacer que te bloqueen el número.
- **No trae el historial viejo.** La captura empieza cuando vinculas el número.
- **Los envíos son reales.** El panel y la API de control envían mensajes en tu nombre. Mantenlos en localhost o detrás de un inicio de sesión.
- WACrew es un proyecto independiente, sin relación con WhatsApp ni con Meta.

## Cómo contribuir

Si WACrew te ahorra tiempo, considera [patrocinar el proyecto](https://github.com/sponsors/sumioshi). Eso paga las horas que lo mantienen.

Los issues y los pull requests son bienvenidos.

```bash
npm test            # Vitest
npx tsc --noEmit    # typecheck
```

La lógica compartida entre el panel y el MCP vive en `web/lib/`. Consulta [CONTRIBUTING.md](./CONTRIBUTING.md).

## Patrocinadores

WACrew es gratis y de código abierto. Los patrocinadores lo mantienen vivo y su nombre o logo aparece aquí.

<a href="https://github.com/sponsors/sumioshi"><img src="https://img.shields.io/badge/Become%20the%20first%20sponsor-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="Become the first sponsor" height="28"></a>

## Licencia

[Apache 2.0](./LICENSE) © [Rodrigo Sumioshi](https://rodrigosumioshi.com). Consulta [NOTICE](./NOTICE).
