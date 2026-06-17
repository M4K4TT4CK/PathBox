/**
 * operator.ts
 *
 * Routing abstraction for PathBox — the single swap point for LLM integration.
 *
 * Offline mode (config.operator.enableOnlineLlm = false) routes requests to
 * the local keyword-matching engine (./engine). Online mode posts to your
 * own backend via config.operator.sendChat (see requestService.ts) —
 * never an external LLM directly.
 *
 * Guards for any AssistantConfig.operator implementation:
 *   - Never call an external AI API directly from the frontend.
 *   - Never hold LLM provider credentials in frontend config.
 *   - Fail closed to offline assistant behavior on any error or non-200 response.
 */

import { getWelcome as offlineGetWelcome, getResponse as offlineGetResponse } from "./engine";
import { runAssistantRequestPipeline } from "./requestService";
import type { AssistantConfig, BotResponse, Message } from "./types";

export function getWelcome(config: AssistantConfig, screen?: string): BotResponse {
  return offlineGetWelcome(config, screen);
}

/**
 * Routes assistant requests to the offline engine or your backend assistant
 * proxy. Any error from the online pipeline falls back to offline.
 */
export async function getResponse(
  config: AssistantConfig,
  message: string,
  history: Message[],
  screen?: string
): Promise<BotResponse> {
  if (config.operator.enableOnlineLlm) {
    try {
      return await runAssistantRequestPipeline(config, message, history, screen);
    } catch {
      return offlineGetResponse(config, message, history, screen);
    }
  }

  const offline = await offlineGetResponse(config, message, history, screen);

  // LLM unknown fallback: when the offline engine can't confidently answer
  // (tone === "unknown") and llmUnknownFallback is enabled, attempt the online
  // pipeline as a second pass. Fails closed to the offline response.
  if (offline.tone === "unknown" && config.operator.llmUnknownFallback) {
    try {
      return await runAssistantRequestPipeline(config, message, history, screen);
    } catch {
      return offline;
    }
  }

  return offline;
}
