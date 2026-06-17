/**
 * requestService.ts
 *
 * Request-context pipeline for PathBox's online mode
 * (operator.getResponse, when config.operator.enableOnlineLlm is true).
 *
 * Pipeline: buildRequestContext -> compactContextWithMcpIfEnabled
 *           -> sendAssistantRequest -> returnAssistantResponse
 *
 * compactContextWithMcpIfEnabled is the documented plug point for a future
 * external MCP (Model Context Protocol) server. Today it only trims the
 * conversation history locally — no new network calls, no data leaves the
 * existing request boundary.
 */

import type { AssistantConfig, AssistantRequestContext, BotResponse, Message } from "./types";

const MAX_COMPACTED_HISTORY_MESSAGES = 10;

/** Builds the request context payload sent to your backend assistant proxy. */
export function buildRequestContext(message: string, history: Message[], screen?: string): AssistantRequestContext {
  return {
    message,
    history: history.map((m) => ({
      role: m.role === "bot" ? "assistant" : "user",
      content: m.text,
    })),
    screen,
  };
}

/**
 * Compacts the request context before it's sent, when
 * config.operator.contextCompactionEnabled is on. Currently a local-only trim
 * of `history` to the most recent exchanges.
 *
 * Plug point for a future external MCP server: a real implementation would
 * replace the local trim with a call to an MCP endpoint that returns a
 * compacted context.
 */
export function compactContextWithMcpIfEnabled(
  context: AssistantRequestContext,
  operatorConfig: Pick<AssistantConfig["operator"], "contextCompactionEnabled">
): AssistantRequestContext {
  if (!operatorConfig.contextCompactionEnabled) return context;
  if (context.history.length <= MAX_COMPACTED_HISTORY_MESSAGES) return context;
  return { ...context, history: context.history.slice(-MAX_COMPACTED_HISTORY_MESSAGES) };
}

/** Fallback when compactContextWithMcpIfEnabled throws: use the uncompacted context. */
export function handleMcpFailure(context: AssistantRequestContext): AssistantRequestContext {
  return context;
}

/** Sends the (possibly compacted) context via the host app's configured sendChat. */
export function sendAssistantRequest(context: AssistantRequestContext, config: AssistantConfig): Promise<{ data: unknown }> {
  return config.operator.sendChat(context);
}

/** Extracts the BotResponse from the backend's response. */
export function returnAssistantResponse(res: { data: unknown }): BotResponse {
  return res.data as BotResponse;
}

/**
 * Runs the full request pipeline. Throws on network/HTTP errors (e.g. a 503
 * placeholder response) — callers fall back to the offline assistant.
 */
export async function runAssistantRequestPipeline(
  config: AssistantConfig,
  message: string,
  history: Message[],
  screen: string | undefined
): Promise<BotResponse> {
  const context = buildRequestContext(message, history, screen);

  let prepared: AssistantRequestContext;
  try {
    prepared = compactContextWithMcpIfEnabled(context, config.operator);
  } catch {
    prepared = handleMcpFailure(context);
  }

  const res = await sendAssistantRequest(prepared, config);
  return returnAssistantResponse(res);
}
