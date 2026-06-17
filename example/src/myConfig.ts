import type { AssistantConfig } from "pathbox-widget";

/**
 * Example PathBox configuration.
 *
 * This is the single object you provide to <AssistantWidget config={...} />.
 * Every field here is app-specific — the PathBox engine itself contains no
 * hardcoded copy, branding, or rules.
 */
export const MY_CONFIG: AssistantConfig = {
  // ── Branding ────────────────────────────────────────────────────────────
  branding: {
    name: "PathBox",
    tagline: "AI Assistant",
    subtitle: "Your app name here",
    inputPlaceholder: "Ask me anything…",
  },

  // ── Copy ────────────────────────────────────────────────────────────────
  welcomeText: "Hi! I'm PathBox. How can I help you today?",
  fuzzyFallbackText: "I'm not 100% sure, but here's what I found: ",
  emptyInputResponse: {
    text: "Go ahead — ask me anything.",
    chips: [],
  },
  fallbackResponse: {
    text: "I didn't catch that.{screenHint} Try rephrasing, or pick a topic below.",
    chips: ["What can you do?", "Help"],
  },

  // ── Chips ────────────────────────────────────────────────────────────────
  defaultChips: ["What can you do?", "Help", "Contact support"],

  // ── Rules ────────────────────────────────────────────────────────────────
  // Each rule maps an array of keywords to a response. The engine scores
  // every rule by counting keyword matches in the user message, then picks
  // the highest-scoring rule.
  rules: [
    {
      keywords: ["help", "support", "stuck", "problem", "issue"],
      response: {
        text: "I'm here to help! Try describing what you're trying to do and I'll guide you through it.",
        chips: ["Contact support", "What can you do?"],
      },
    },
    {
      keywords: ["what can you do", "capabilities", "features"],
      response: {
        text: "I can answer questions, navigate you around the app, guide you through forms step-by-step, and even fill in fields for you. Just ask!",
        chips: ["Show me a walkthrough", "Take me somewhere"],
      },
    },
    {
      keywords: ["contact", "email", "phone", "reach"],
      response: {
        text: "You can reach the support team at <b>support@example.com</b> or via the in-app chat.",
        chips: ["What can you do?"],
      },
    },
  ],

  // ── Context boosts ───────────────────────────────────────────────────────
  // Boost a rule's score when the last bot reply covered a related topic.
  // Drives multi-turn continuity without hardcoded state.
  contextBoosts: [
    {
      when: (lastText) => lastText.includes("help") || lastText.includes("support"),
      relatedKeywords: ["contact", "email"],
    },
  ],

  // ── Navigation ───────────────────────────────────────────────────────────
  navTriggers: ["take me", "go to", "open", "navigate"],
  navIntents: [
    {
      patterns: ["home", "dashboard"],
      screen: "home",
      label: "Home",
    },
    {
      patterns: ["settings", "preferences"],
      screen: "settings",
      label: "Settings",
    },
  ],
  navDestinations: [
    { screen: "home", label: "Home" },
    { screen: "settings", label: "Settings" },
  ],

  // ── Screen labels & chips ────────────────────────────────────────────────
  // Used in welcome messages and fallback text when screen prop is set.
  screenLabels: {
    home: "Home",
    settings: "Settings",
  },
  screenWelcomeChips: {
    home: ["What can you do?", "Take me to Settings"],
    settings: ["How do I change my password?", "What can you do?"],
  },

  // ── Walkthroughs ─────────────────────────────────────────────────────────
  // Define step-by-step guided walkthroughs for any screen.
  // `fieldSelector` is a CSS selector for the field to highlight.
  walkthroughSteps: {
    settings: [
      {
        title: "Profile name",
        text: "Enter your display name here. This appears across the app.",
        fieldSelector: "#profile-name",
        placement: "bottom",
      },
      {
        title: "Email address",
        text: "Your email is used for account recovery and notifications.",
        fieldSelector: "#profile-email",
        placement: "bottom",
      },
    ],
  },

  // ── Command groups ────────────────────────────────────────────────────────
  // Shown in the Topics pop-out panel.
  commandGroups: [
    {
      label: "Navigation",
      commands: ["Take me to Home", "Take me to Settings"],
    },
    {
      label: "Help",
      commands: ["What can you do?", "Contact support"],
    },
  ],

  // ── Storage ───────────────────────────────────────────────────────────────
  storageKeyPrefix: "myapp.pathbox.",

  // ── Operator ─────────────────────────────────────────────────────────────
  // Set enableOnlineLlm: true and provide a sendChat function to use
  // your own LLM backend. PathBox never calls an LLM directly.
  operator: {
    mode: "offline",
    enableOnlineLlm: false,
    contextCompactionEnabled: false,
    sendChat: async (context) => {
      // Replace with your own fetch:
      // const res = await fetch("/api/v1/assistant/chat", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      //   body: JSON.stringify(context),
      // });
      // return { data: await res.json() };
      return { data: {} };
    },
  },

  // ── Audit hook (optional) ────────────────────────────────────────────────
  onInteraction: (entry) => {
    console.log("[PathBox audit]", entry);
    // Send to your analytics/audit endpoint here.
  },
};
