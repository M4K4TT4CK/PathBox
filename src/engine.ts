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

import type { AssistantConfig, BotResponse, Message, NavIntent, Rule } from "./types";

export function detectNavIntent(config: AssistantConfig, text: string): NavIntent | null {
  const hasNavTrigger = config.navTriggers.some((t) => text.includes(t));
  if (!hasNavTrigger) return null;

  let best: NavIntent | null = null;
  let bestScore = 0;

  for (const intent of config.navIntents) {
    const hits = intent.patterns.filter((p) => text.includes(p)).length;
    if (hits > bestScore) {
      bestScore = hits;
      best = intent;
    }
  }

  return best;
}

function scoreRule(text: string, keywords: string[]): number {
  return keywords.filter((kw) => text.includes(kw)).length;
}

// Context boost: if the last bot message covers a related topic, nudge
// related rules up. Drives multi-turn conversation continuity without
// requiring hardcoded state.
function contextBoost(config: AssistantConfig, rule: Rule, lastBotText: string): number {
  if (!lastBotText) return 0;
  let boost = 0;
  for (const cb of config.contextBoosts) {
    if (cb.when(lastBotText) && rule.keywords.some((k) => cb.relatedKeywords.includes(k))) {
      boost += 1;
    }
  }
  return boost;
}

export function hasWalkthrough(config: AssistantConfig, screen?: string): boolean {
  return !!screen && screen in config.walkthroughSteps;
}

export const WALKTHROUGH_OFFER_TEXT =
  "Looks like you've been on this page a moment — want me to walk you through it field by field?";
export const WALKTHROUGH_END_TEXT =
  "That's the end of the walkthrough — let me know if you need anything else!";
export const WALKTHROUGH_DONE_TEXT = "Glad I could help! Let me know if you need anything else.";
export const WALKTHROUGH_STOPPED_TEXT = "No problem — walkthrough stopped. Ask me anything else.";
export const WALKTHROUGH_DISMISSED_TEXT = "Sounds good — I'm here if you change your mind.";
export const MAIN_MENU_CHIPS = ["Main menu"];

export function getWalkthroughOffer(config: AssistantConfig): BotResponse {
  return {
    text: config.walkthroughOfferText ?? WALKTHROUGH_OFFER_TEXT,
    chips: ["Start walkthrough", "Not now"],
  };
}

export function getWalkthroughStep(config: AssistantConfig, screen: string, index: number): BotResponse {
  const steps = config.walkthroughSteps[screen] ?? [];
  const step = steps[index];
  if (!step) {
    return {
      text: WALKTHROUGH_END_TEXT,
      chips: MAIN_MENU_CHIPS,
    };
  }
  const isLast = index === steps.length - 1;
  return {
    text: `<b>${step.title}</b><br/><br/>${step.text}`,
    chips: isLast ? ["Done", "Stop walkthrough"] : ["Next", "Stop walkthrough"],
  };
}

export function getWelcome(config: AssistantConfig, screen?: string): BotResponse {
  const where = screen && config.screenLabels[screen] ? `You're on <b>${config.screenLabels[screen]}</b>. ` : "";
  const chips: string[] = (screen ? config.screenWelcomeChips[screen] : undefined) ?? config.defaultChips;
  return {
    text: `${where}${config.welcomeText}`,
    chips,
  };
}

export async function getResponse(
  config: AssistantConfig,
  message: string,
  history: Message[],
  screen?: string
): Promise<BotResponse> {
  const lower = message.toLowerCase().trim();

  if (!lower) {
    return config.emptyInputResponse;
  }

  // 1. Fill-field intent — "set X to Y", "fill X with Y", etc.
  const fillMatch = lower.match(/^(?:set|fill|update|change|put)\s+(.+?)\s+(?:to|with|as)\s+(.+)$/);
  if (fillMatch) {
    const fieldName = fillMatch[1].trim();
    const value = fillMatch[2].trim();
    return {
      text: `Sure — setting <b>${fieldName}</b> to <b>${value}</b>.`,
      fillField: { fieldName, value },
      chips: MAIN_MENU_CHIPS,
    };
  }

  // 2. Navigation intent — takes priority over rules
  const navIntent = detectNavIntent(config, lower);
  if (navIntent) {
    return {
      text: `Sure — navigating you to <b>${navIntent.label}</b> now.`,
      navigate: navIntent.screen,
      chips: [],
    };
  }

  // 3. Chip shortcut nav (e.g. "take me to X" chips)
  for (const intent of config.navIntents) {
    const chipVariants = [
      `take me to ${intent.label.toLowerCase()}`,
      `open ${intent.label.toLowerCase()}`,
      `go to ${intent.label.toLowerCase()}`,
    ];
    if (chipVariants.some((v) => lower === v || lower.includes(v))) {
      return {
        text: `Sure — navigating you to <b>${intent.label}</b> now.`,
        navigate: intent.screen,
        chips: [],
      };
    }
  }

  // 4. Scoring with context boost
  const lastBotText = history.filter((m) => m.role === "bot").slice(-1)[0]?.text.toLowerCase() ?? "";
  let best: Rule | null = null;
  let bestScore = 0;

  for (const rule of config.rules) {
    const s = scoreRule(lower, rule.keywords) + contextBoost(config, rule, lastBotText);
    if (s > bestScore) {
      bestScore = s;
      best = rule;
    }
  }

  if (best) return best.response;

  // 5. Fuzzy fallback — try partial prefix match
  for (const rule of config.rules) {
    if (rule.keywords.some((kw) => kw.length >= 4 && lower.includes(kw.slice(0, 4)))) {
      return {
        ...rule.response,
        text: `${config.fuzzyFallbackText}${rule.response.text}`,
        tone: "unknown",
      };
    }
  }

  // 6. Last resort with screen context
  const screenHint = screen && config.screenLabels[screen]
    ? ` You're currently on <b>${config.screenLabels[screen]}</b>.`
    : "";

  return {
    ...config.fallbackResponse,
    text: config.fallbackResponse.text.replace("{screenHint}", screenHint),
    tone: "unknown",
  };
}
