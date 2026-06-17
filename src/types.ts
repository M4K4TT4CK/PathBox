/**
 * types.ts
 *
 * Shared types for the PathBox engine, UI, and host-app config.
 * This file contains no app-specific copy, rules, or branding —
 * everything specific to your app is supplied at runtime via an
 * `AssistantConfig` value.
 */

export type AuditEntry = {
  timestamp: string;
  screen?: string;
  userMessage: string;
  botResponse: string;
  tone?: string;
};

export type BotResponse = {
  text: string;
  chips?: string[];
  /** Screen name — AssistantWidget calls onNavigate when present. */
  navigate?: string;
  /** "unknown" marks a fuzzy/fallback match — plays a distinct sound. */
  tone?: "unknown";
  /** When present, requests that the host app populate a form field. */
  fillField?: { fieldName: string; value: string };
};

export type Message = {
  role: "user" | "bot";
  text: string;
};

/** Message with a stable React key — used internally by the chat UI. */
export type ChatMessage = Message & { id: number };

export type Rule = {
  keywords: string[];
  response: BotResponse;
};

export type NavIntent = {
  patterns: string[];
  screen: string;
  label: string;
};

export type CommandGroup = { label: string; commands: string[] };

export type WalkthroughStep = {
  title: string;
  text: string;
  /** CSS selector for the field/section this step highlights. */
  fieldSelector?: string;
  /** Preferred side of the target the pointer bubble appears on. */
  placement?: "top" | "bottom" | "left" | "right";
  /**
   * When a `notifyWalkthroughFieldComplete` event fires with this key
   * for the current screen, the walkthrough auto-advances to the next step.
   */
  completeKey?: string;
};

/**
 * Boosts a rule's match score when the assistant's previous reply covered a
 * related topic, driving multi-turn continuity without hardcoded state.
 */
export type ContextBoostRule = {
  when: (lastBotText: string) => boolean;
  relatedKeywords: string[];
};

export type AssistantMode = "offline" | "online_llm";

export type AssistantRequestContext = {
  message: string;
  history: Array<{ role: "assistant" | "user"; content: string }>;
  screen?: string;
};

export type AssistantOperatorConfig = {
  mode: AssistantMode;
  enableOnlineLlm: boolean;
  /**
   * When true and the offline engine returns tone === "unknown", the operator
   * attempts a second pass via the online LLM pipeline before giving up.
   * Requires sendChat to be configured. Fails closed to the offline response.
   */
  llmUnknownFallback?: boolean;
  /**
   * Local-only request-context compaction. When true, the conversation
   * history sent to `sendChat` is trimmed to the most recent exchanges.
   * No additional network calls are introduced by this flag.
   */
  contextCompactionEnabled: boolean;
  /** Sends the request context to your backend assistant proxy. */
  sendChat: (context: AssistantRequestContext) => Promise<{ data: unknown }>;
};

/**
 * The single contract your app implements to brand and configure PathBox.
 * Everything app-specific — copy, rules, navigation, walkthrough content,
 * and branding — lives in one of these.
 */
export type AssistantConfig = {
  branding: {
    name: string;
    tagline: string;
    subtitle?: string;
    inputPlaceholder?: string;
  };
  /** Shown (with a screen-context prefix) on the welcome message. */
  welcomeText: string;
  /** Prefixed to a rule's response text on a fuzzy/partial keyword match. */
  fuzzyFallbackText: string;
  /** Returned when the user sends an empty/whitespace message. */
  emptyInputResponse: BotResponse;
  /**
   * Returned when nothing matches. `text` may contain the literal
   * placeholder `{screenHint}`, replaced with a short "you're on X" clause
   * (or "") before display.
   */
  fallbackResponse: BotResponse;
  /** Chips shown when the current screen has no entry in `screenWelcomeChips`. */
  defaultChips: string[];
  /** Optional override for the idle walkthrough offer text. */
  walkthroughOfferText?: string;
  rules: Rule[];
  contextBoosts: ContextBoostRule[];
  navIntents: NavIntent[];
  navDestinations: { screen: string; label: string }[];
  navTriggers: string[];
  commandGroups: CommandGroup[];
  walkthroughSteps: Record<string, WalkthroughStep[]>;
  screenLabels: Record<string, string>;
  screenWelcomeChips: Record<string, string[]>;
  /** localStorage key prefix for per-screen walkthrough toggle, e.g. "myapp.walkthrough." */
  storageKeyPrefix: string;
  operator: AssistantOperatorConfig;
  /**
   * Called after every completed user→bot exchange. Use this to ship
   * interaction data to an analytics or audit endpoint.
   */
  onInteraction?: (entry: AuditEntry) => void;
};
