/**
 * engine.ts
 *
 * Brand-neutral intent/scoring/response engine for PathBox. Every function
 * is parameterized by an `AssistantConfig` — this file contains no app-specific
 * copy, rules, or branding. See the example/ folder for a sample config.
 *
 * API shape:
 *   getWelcome(config, screen?): BotResponse
 *   getResponse(config, message, history, screen?): Promise<BotResponse>
 */
import type { AssistantConfig, BotResponse, Message, NavIntent } from "./types";
export declare function detectNavIntent(config: AssistantConfig, text: string): NavIntent | null;
export declare function hasWalkthrough(config: AssistantConfig, screen?: string): boolean;
export declare const WALKTHROUGH_OFFER_TEXT = "Looks like you've been on this page a moment \u2014 want me to walk you through it field by field?";
export declare const WALKTHROUGH_END_TEXT = "That's the end of the walkthrough \u2014 let me know if you need anything else!";
export declare const WALKTHROUGH_DONE_TEXT = "Glad I could help! Let me know if you need anything else.";
export declare const WALKTHROUGH_STOPPED_TEXT = "No problem \u2014 walkthrough stopped. Ask me anything else.";
export declare const WALKTHROUGH_DISMISSED_TEXT = "Sounds good \u2014 I'm here if you change your mind.";
export declare const MAIN_MENU_CHIPS: string[];
export declare function getWalkthroughOffer(config: AssistantConfig): BotResponse;
export declare function getWalkthroughStep(config: AssistantConfig, screen: string, index: number): BotResponse;
export declare function getWelcome(config: AssistantConfig, screen?: string): BotResponse;
export declare function getResponse(config: AssistantConfig, message: string, history: Message[], screen?: string): Promise<BotResponse>;
