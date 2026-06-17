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
/** Builds the request context payload sent to your backend assistant proxy. */
export declare function buildRequestContext(message: string, history: Message[], screen?: string): AssistantRequestContext;
/**
 * Compacts the request context before it's sent, when
 * config.operator.contextCompactionEnabled is on. Currently a local-only trim
 * of `history` to the most recent exchanges.
 *
 * Plug point for a future external MCP server: a real implementation would
 * replace the local trim with a call to an MCP endpoint that returns a
 * compacted context.
 */
export declare function compactContextWithMcpIfEnabled(context: AssistantRequestContext, operatorConfig: Pick<AssistantConfig["operator"], "contextCompactionEnabled">): AssistantRequestContext;
/** Fallback when compactContextWithMcpIfEnabled throws: use the uncompacted context. */
export declare function handleMcpFailure(context: AssistantRequestContext): AssistantRequestContext;
/** Sends the (possibly compacted) context via the host app's configured sendChat. */
export declare function sendAssistantRequest(context: AssistantRequestContext, config: AssistantConfig): Promise<{
    data: unknown;
}>;
/** Extracts the BotResponse from the backend's response. */
export declare function returnAssistantResponse(res: {
    data: unknown;
}): BotResponse;
/**
 * Runs the full request pipeline. Throws on network/HTTP errors (e.g. a 503
 * placeholder response) — callers fall back to the offline assistant.
 */
export declare function runAssistantRequestPipeline(config: AssistantConfig, message: string, history: Message[], screen: string | undefined): Promise<BotResponse>;
