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
import type { AssistantConfig, BotResponse, Message } from "./types";
export declare function getWelcome(config: AssistantConfig, screen?: string): BotResponse;
/**
 * Routes assistant requests to the offline engine or your backend assistant
 * proxy. Any error from the online pipeline falls back to offline.
 */
export declare function getResponse(config: AssistantConfig, message: string, history: Message[], screen?: string): Promise<BotResponse>;
