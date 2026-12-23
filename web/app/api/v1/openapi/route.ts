import { COPY } from "@/lib/i18n";
import { localeFromHeaders } from "@/lib/i18n-server";
import { NextResponse } from "next/server";
import { preflight, rota } from "@/lib/api-v1";

export const runtime = "nodejs";

/** Especificação da API, para gerar cliente ou abrir num visualizador. */
export const GET = rota("read", async ({ req }) => {
  const t = COPY[await localeFromHeaders()];

  const CHAT = {
    type: "object",
    properties: {
      slug: { type: "string" },
      name: { type: "string" },
      jid: { type: "string", nullable: true },
      messageCount: { type: "integer" },
      lastTimestamp: { type: "string", nullable: true },
      lastPreview: { type: "string", nullable: true },
      unread: { type: "integer" },
      muted: { type: "boolean" },
    },
  } as const;

  const MENSAGEM = {
    type: "object",
    properties: {
      id: { type: "string" },
      timestamp: { type: "string", format: "date-time" },
      fromMe: { type: "boolean" },
      senderName: { type: "string" },
      type: { type: "string", description: "text, image, audio, video, document, poll, call" },
      text: { type: "string", nullable: true },
      quotedText: { type: "string", nullable: true },
      mediaPath: { type: "string", nullable: true, description: t.api.openapiMediaPathDesc },
      transcript: { type: "string", nullable: true },
      reactions: { type: "array", items: { type: "object" } },
    },
  } as const;

  const ERRO = {
    type: "object",
    properties: {
      error: {
        type: "object",
        properties: { code: { type: "string" }, message: { type: "string" } },
      },
    },
  } as const;

  const respostaErroRef = { description: t.api.openapiError, content: { "application/json": { schema: ERRO } } };
  const base = new URL(req.url).origin;
  return NextResponse.json({
    openapi: "3.1.0",
    info: {
      title: "WhatsApp Collector API",
      version: "1.0.0",
      description:
        t.api.openapiDescription,
    },
    servers: [{ url: `${base}/api/v1` }],
    components: {
      securitySchemes: { bearer: { type: "http", scheme: "bearer" } },
      schemas: { Chat: CHAT, Message: MENSAGEM, Error: ERRO },
    },
    security: [{ bearer: [] }],
    paths: {
      "/health": { get: { summary: t.api.openapiHealth, responses: { 200: { description: "ok" } } } },
      "/chats": {
        get: {
          summary: t.api.openapiListChats,
          parameters: [
            { name: "q", in: "query", schema: { type: "string" } },
            { name: "limit", in: "query", schema: { type: "integer", default: 100, maximum: 500 } },
            { name: "offset", in: "query", schema: { type: "integer" } },
          ],
          responses: { 200: { description: t.api.openapiList, content: { "application/json": { schema: { type: "object", properties: { data: { type: "array", items: CHAT } } } } } }, 401: respostaErroRef },
        },
      },
      "/chats/{slug}": {
        get: { summary: t.api.openapiChatDetail, responses: { 200: { description: "ok" }, 404: respostaErroRef } },
        patch: {
          summary: t.api.openapiUpdateTriage,
          responses: { 200: { description: "ok" }, 403: respostaErroRef },
        },
      },
      "/chats/{slug}/messages": {
        get: {
          summary: t.api.openapiHistory,
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer", default: 100, maximum: 500 } },
            { name: "before", in: "query", schema: { type: "string" }, description: t.api.openapiBeforeDesc },
          ],
          responses: { 200: { description: t.api.openapiMessages, content: { "application/json": { schema: { type: "object", properties: { data: { type: "array", items: MENSAGEM } } } } } } },
        },
        post: {
          summary: t.api.openapiSend,
          parameters: [{ name: "Idempotency-Key", in: "header", schema: { type: "string" } }],
          responses: {
            200: {
              description:
                t.api.openapiSent,
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "object",
                        properties: {
                          slug: { type: "string" },
                          jid: { type: "string" },
                          mode: { type: "string", enum: ["confirm", "autonomous"] },
                          sent: { type: "string", enum: ["text", "media"] },
                          ticket: { type: "string", description: t.api.openapiTicketDesc },
                          startsInSeconds: { type: "number", description: t.api.openapiStartsDesc },
                          typingSeconds: { type: "number", description: t.api.openapiTypingDesc },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: respostaErroRef,
          },
        },
      },
      "/chats/{slug}/events": { get: { summary: t.api.openapiEvents, responses: { 200: { description: "text/event-stream" } } } },
      "/messages/{id}": { patch: { summary: t.api.openapiEditMessage, responses: { 200: { description: "ok" } } } },
      "/messages/{id}/reaction": {
        put: { summary: t.api.openapiSetReaction, responses: { 200: { description: "ok" } } },
        delete: { summary: t.api.openapiRemoveReaction, responses: { 200: { description: "ok" } } },
      },
      "/contacts": { get: { summary: t.api.openapiContacts, responses: { 200: { description: "ok" } } } },
      "/media/{path}": { get: { summary: t.api.openapiMediaFile, responses: { 200: { description: t.api.openapiBinary } } } },
      "/radar": { get: { summary: t.api.openapiRadar, responses: { 200: { description: "ok" } } } },
      "/agente/fila": { get: { summary: t.api.openapiAgentQueue, parameters: [{ name: "slug", in: "query", required: false, schema: { type: "string" } }], responses: { 200: { description: t.api.openapiAgentQueueList } } } },
      "/agente/checkpoint": { post: { summary: t.api.openapiCheckpoint, requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["slug", "ate"], properties: { slug: { type: "string" }, ate: { type: "string", format: "date-time" } } } } } }, responses: { 200: { description: t.api.openapiCheckpointResp } } } },
      "/agente/despacho": { post: { summary: t.api.openapiDespacho, requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["passada", "itens"], properties: { passada: { type: "string", example: "2026-09-04T0610" }, itens: { type: "array" } } } } } }, responses: { 200: { description: t.api.openapiDespachoResp } } } },
      "/features": { get: { summary: t.api.openapiFeatures, responses: { 200: { description: t.api.openapiFeaturesList } } }, post: { summary: t.api.openapiRegisterFeature, requestBody: { required: true, content: { "application/json": { schema: { type: "object", required: ["slug", "nome"], properties: { slug: { type: "string" }, nome: { type: "string" }, ref: { type: "string" }, origem: { type: "string", enum: ["mcp", "pr"] }, por: { type: "string" }, em: { type: "string", format: "date-time", description: t.api.openapiFeatureEm } } } } } }, responses: { 200: { description: t.api.openapiFeaturesResp } } } },
    },
  });
});

export const OPTIONS = (req: Request): NextResponse => preflight(req);
