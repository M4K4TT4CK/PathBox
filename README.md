<div align="center">
  <img src="./assets/brand/pathbox-banner.svg" alt="PathBox — Drop-in AI assistant widget for React" width="820"/>
  <br/><br/>

  ![React 18+](https://img.shields.io/badge/React-18%2B-e0475c?style=flat-square&logo=react&logoColor=white)
  ![TypeScript](https://img.shields.io/badge/TypeScript-supported-3178C6?style=flat-square&logo=typescript&logoColor=white)
  ![Zero runtime deps](https://img.shields.io/badge/runtime_deps-zero-3ddc84?style=flat-square)
  ![ESM + UMD](https://img.shields.io/badge/bundle-ESM_%2B_UMD-555555?style=flat-square)
  ![Source Available](https://img.shields.io/badge/license-source_available-555555?style=flat-square)

  <br/>

  **A floating AI assistant for React apps.** Offline keyword engine, optional LLM backend, guided walkthroughs, form autofill, Web Audio sounds, and full TypeScript types — all in one self-contained package. Zero external runtime dependencies.

</div>

---

## Features

| Feature | Description |
|---|---|
| Offline keyword engine | Rule-based intent matching with context boosts and fuzzy fallback — works with no backend |
| Optional LLM backend | Point `sendChat` at your own backend proxy; PathBox never calls an LLM directly |
| Guided walkthroughs | Step-by-step field-by-field walkthroughs with a viewport-clamped pointer bubble |
| Form autofill | "Set name to John" dispatches via `fieldBus` to your form handler |
| Error integration | `reportErrors(screen, errors[])` causes PathBox to proactively offer help |
| Conversation persistence | `sessionStorage`-backed history survives navigation; restores on re-open |
| Unread badge | Green dot on FAB when screen-specific context is available |
| Copy button | Hover-revealed copy button on every bot message |
| Keyboard shortcut | `?` or `Ctrl+/` opens/closes the panel |
| Web Audio sounds | Synthesized at runtime — no audio files, no licensing concerns |
| Sound mute toggle | Per-user mute preference persisted in `localStorage` |
| Expand/collapse | Chevron button doubles the panel height |
| Audit hook | `onInteraction` callback fires after every exchange |
| Screen navigation | `navigate` field in `BotResponse` calls your `onNavigate` handler |
| Take Me To panel | Jump-to-screen quick-nav dropdown |
| Topics panel | Browsable command groups |

---

## Installation

```bash
# From npm (once published)
npm install pathbox-widget

# Or from this directory
npm install /path/to/pathbox-widget
```

PathBox requires **React 18**:

```bash
npm install react react-dom
```

---

## Quick Start

### 1. Import the widget and CSS

```tsx
import { AssistantWidget } from "pathbox-widget";
import "pathbox-widget/dist/pathbox.css";
```

### 2. Define CSS custom properties on `:root`

PathBox uses these CSS variables for theming. Define them in your global stylesheet:

```css
:root {
  --accent: #e0475c;           /* accent color — walkthrough titles, highlights */
  --text: rgba(255,255,255,0.92);
  --text-35: rgba(255,255,255,0.35);  /* muted / label text */
  --text-60: rgba(255,255,255,0.60);  /* secondary body text */
  --glass-bg: rgba(255,255,255,0.06);
  --glass-border: rgba(255,255,255,0.14);
  --surface-2: rgba(255,255,255,0.03); /* optional, panel dropdowns */
}
```

### 3. Create your config

Copy `example/src/myConfig.ts` as a starting point, or write your own:

```ts
import type { AssistantConfig } from "pathbox-widget";

export const MY_CONFIG: AssistantConfig = {
  branding: {
    name: "Aria",
    tagline: "AI Assistant",
    subtitle: "My App",
    inputPlaceholder: "Ask me anything…",
  },
  welcomeText: "Hi! I'm Aria. How can I help?",
  fuzzyFallbackText: "I'm not 100% sure, but: ",
  emptyInputResponse: { text: "Go ahead — ask me anything.", chips: [] },
  fallbackResponse: {
    text: "I didn't catch that.{screenHint}",
    chips: ["What can you do?"],
  },
  defaultChips: ["What can you do?", "Help"],
  rules: [
    {
      keywords: ["help", "stuck"],
      response: { text: "I'm here to help! What are you trying to do?", chips: [] },
    },
  ],
  contextBoosts: [],
  navIntents: [],
  navDestinations: [],
  navTriggers: [],
  commandGroups: [],
  walkthroughSteps: {},
  screenLabels: {},
  screenWelcomeChips: {},
  storageKeyPrefix: "myapp.pathbox.",
  operator: {
    mode: "offline",
    enableOnlineLlm: false,
    contextCompactionEnabled: false,
    sendChat: async () => ({ data: {} }),
  },
};
```

### 4. Mount the widget

```tsx
import { useState } from "react";
import { AssistantWidget } from "pathbox-widget";
import "pathbox-widget/dist/pathbox.css";
import { MY_CONFIG } from "./myConfig";

export default function App() {
  const [screen, setScreen] = useState("home");

  return (
    <>
      {/* your app content */}
      <AssistantWidget
        config={MY_CONFIG}
        screen={screen}          // optional — current route/page identifier
        onNavigate={setScreen}   // optional — called when bot returns a navigate field
      />
    </>
  );
}
```

That's it. The widget is fixed-position and renders outside your normal layout flow.

---

## Configuration Reference

`AssistantConfig` is the single object you pass to `<AssistantWidget config={...} />`.

### Branding

```ts
branding: {
  name: string;               // Shown in panel header and FAB aria-label
  tagline: string;            // Shown in panel sub-header
  subtitle?: string;          // Optional — appended after tagline with "·"
  inputPlaceholder?: string;  // Default: "Ask me anything…"
}
```

### Copy

| Field | Type | Description |
|---|---|---|
| `welcomeText` | `string` | Message shown when the panel opens. Prefixed with "You're on X." when `screen` and a `screenLabels` entry match. |
| `fuzzyFallbackText` | `string` | Prepended to a rule's text on a fuzzy/partial keyword match. |
| `emptyInputResponse` | `BotResponse` | Returned when the user sends an empty message. |
| `fallbackResponse` | `BotResponse` | Returned when nothing matches. `{screenHint}` in `text` is replaced with the current screen name. |
| `defaultChips` | `string[]` | Chips shown when no screen-specific chips are defined and no response chips are returned. |
| `walkthroughOfferText?` | `string` | Override the idle walkthrough offer text. |

### Rules

Each rule maps keywords to a response. The engine scores every rule against the user message and picks the highest scorer.

```ts
rules: [
  {
    keywords: ["password", "reset", "forgot"],
    response: {
      text: "To reset your password, click <b>Forgot password</b> on the login screen.",
      chips: ["Take me to login"],
    },
  },
]
```

### Context Boosts

Boost a rule's score when the last bot reply covered a related topic. Drives multi-turn continuity.

```ts
contextBoosts: [
  {
    when: (lastBotText) => lastBotText.includes("password"),
    relatedKeywords: ["reset", "forgot", "change"],
  },
]
```

### Navigation

```ts
navTriggers: ["take me", "go to", "open", "navigate"],  // any of these in the message enables nav scoring
navIntents: [
  { patterns: ["dashboard", "home"], screen: "home", label: "Home" },
],
navDestinations: [
  { screen: "home", label: "Home" },     // shown in the "Take Me To" dropdown
],
```

When a nav intent is matched, the bot replies with a `navigate` field. `AssistantWidget` calls `onNavigate(screen)` after 600ms.

### Screen Labels and Chips

```ts
screenLabels: {
  "checkout": "Checkout",
  "profile": "Your Profile",
},
screenWelcomeChips: {
  "checkout": ["How do I apply a coupon?", "What payment methods are accepted?"],
  "profile": ["How do I change my password?"],
},
```

### Walkthroughs

Define step-by-step guided walkthroughs for any screen. The "Walkthrough: Off/On" toggle appears in the panel header when the current screen has steps.

```ts
walkthroughSteps: {
  "checkout": [
    {
      title: "Shipping address",
      text: "Enter your delivery address. We'll calculate shipping costs automatically.",
      fieldSelector: "#shipping-address",  // CSS selector to highlight
      placement: "bottom",                 // top | bottom | left | right
      completeKey: "shipping",             // optional: auto-advance key
    },
    {
      title: "Payment",
      text: "Choose your payment method and enter your card details.",
      fieldSelector: "#payment-section",
      placement: "top",
    },
  ],
}
```

To auto-advance on field completion:

```ts
import { notifyWalkthroughFieldComplete } from "pathbox-widget";

// Call this when the user completes a field (e.g. on blur or validation success)
notifyWalkthroughFieldComplete("checkout", "shipping");
```

### Command Groups

Shown in the "Topics" pop-out panel:

```ts
commandGroups: [
  {
    label: "Account",
    commands: ["How do I change my password?", "How do I cancel my subscription?"],
  },
],
```

### Storage

```ts
storageKeyPrefix: "myapp.pathbox.",
// Used for:
//   - Per-screen walkthrough toggle:  "${prefix}${screen}"
//   - Sound mute preference:          "${prefix}sound-muted"
//   - Session messages:               "${prefix}session-messages"
//   - First-time chip flag:           "${prefix}introduced"
```

### Operator (Online LLM)

```ts
operator: {
  mode: "offline",            // "offline" | "online_llm"
  enableOnlineLlm: false,     // set true to use sendChat
  llmUnknownFallback: false,  // retry online when offline returns tone: "unknown"
  contextCompactionEnabled: false,  // trim history to last 10 messages before sending
  sendChat: async (context) => {
    const res = await fetch("/api/v1/assistant/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify(context),
    });
    if (!res.ok) throw new Error(`${res.status}`);
    return { data: await res.json() };
  },
},
```

PathBox **never calls an LLM directly**. `sendChat` is your own backend. If it throws or returns non-200, PathBox silently falls back to offline mode.

The full backend API contract is documented in [`docs/openapi/pathbox-api.yaml`](docs/openapi/pathbox-api.yaml) (OpenAPI 3.0.3). Use it to generate server stubs, Postman collections, or client SDKs.

The `context` passed to `sendChat` has this shape (matching the OpenAPI spec):

```ts
{
  message: string;
  history: Array<{ role: "user" | "assistant"; content: string }>;
  screen?: string;
}
```

The expected response shape matches `BotResponse`:

```ts
{
  text: string;
  chips?: string[];
  navigate?: string;
  fillField?: { fieldName: string; value: string };
}
```

### Audit Hook

```ts
onInteraction: (entry) => {
  // entry: { timestamp, screen?, userMessage, botResponse, tone? }
  fetch("/api/audit", { method: "POST", body: JSON.stringify(entry) });
},
```

---

## Bus APIs

PathBox exposes three lightweight pub/sub buses for deeper host app integration.

### errorBus — Form Validation

```ts
import { reportErrors } from "pathbox-widget";

// Call this whenever your form's validation state changes.
// PathBox will show an unread badge and offer to explain errors.
reportErrors("checkout", [
  "Card number is required",
  "Expiry date is invalid",
]);

// Clear errors when the form is valid
reportErrors("checkout", []);
```

### fieldBus — Form Autofill

PathBox detects "set X to Y" / "fill X with Y" instructions and dispatches them via `fieldBus`. Register a handler to apply the values to your form:

```ts
import { onFieldFillRequest } from "pathbox-widget";

// Register once, outside your component (module scope is fine)
onFieldFillRequest((screen, fieldName, value) => {
  if (screen !== "checkout") return;
  // apply to your form state
  setFormValues((prev) => ({ ...prev, [fieldName]: value }));
});
```

### walkthroughBus — Step Auto-Advance

```ts
import { notifyWalkthroughFieldComplete } from "pathbox-widget";

// Call when a field is completed (validated, blurred, etc.)
// PathBox auto-advances to the next walkthrough step if the step's
// completeKey matches.
notifyWalkthroughFieldComplete("checkout", "shipping");
```

---

## Props

```ts
interface AssistantWidgetProps {
  config: AssistantConfig;       // Required — your config object
  screen?: string;               // Optional — current page/route identifier
  onNavigate?: (screen: string) => void;  // Optional — called on bot navigation
}
```

---

## Running the Example

```bash
# 1. Build the library first
cd pathbox-widget
npm install
npm run build

# 2. Install and run the example
cd example
npm install
npm run dev
```

Open `http://localhost:5173`.

Try:
- Click the red FAB button (bottom right) or press `?`
- Type "What can you do?"
- Navigate to Settings and try "set email to test@example.com"
- Click "Simulate validation errors" then open the widget
- Enable the walkthrough via the toggle in the panel header

---

## Building

```bash
npm run build
```

Outputs:
- `dist/pathbox-widget.es.js` — ES module
- `dist/pathbox-widget.umd.js` — UMD bundle (for CDN/script tag use)
- `dist/pathbox.css` — extracted styles
- `dist/index.d.ts` + supporting `.d.ts` files — TypeScript declarations

---

## Customizing Styles

All PathBox styles use the `chatbot-` and `walkthrough-pointer-` class prefixes. Override any class in your own stylesheet after importing `pathbox.css`:

```css
/* Example: change the FAB accent color */
.chatbot-fab {
  background: linear-gradient(145deg, #4f46e5 0%, #2d27b0 100%);
  box-shadow: 0 4px 24px rgba(79,70,229,0.65), 0 2px 10px rgba(0,0,0,0.55);
}

/* Example: wider panel */
.chatbot-panel {
  width: 420px;
  max-width: min(420px, calc(100vw - 40px));
}
```

---

## TypeScript Types

All types are exported from the package root:

```ts
import type {
  AssistantConfig,
  AssistantOperatorConfig,
  AssistantRequestContext,
  AuditEntry,
  BotResponse,
  CommandGroup,
  ContextBoostRule,
  Message,
  NavIntent,
  Rule,
  WalkthroughStep,
} from "pathbox-widget";
```

---

## Architecture

```
AssistantWidget (React component)
    │
    ├── operator.ts       — routes offline vs. online
    │       ├── engine.ts         — keyword scoring, nav intent, fill intent
    │       └── requestService.ts — online pipeline (buildContext → sendChat)
    │
    ├── errorBus.ts       — reportErrors / onErrors pub/sub
    ├── fieldBus.ts       — dispatchFieldFill / onFieldFillRequest pub/sub
    ├── walkthroughBus.ts — notifyWalkthroughFieldComplete pub/sub
    ├── WalkthroughPointer.tsx — viewport-clamped step bubble
    ├── useWalkthroughToggle.ts — per-screen toggle with localStorage
    └── sounds.ts         — Web Audio API synthesized sounds
```

**Operator behavior:**

| `enableOnlineLlm` | `llmUnknownFallback` | Behavior |
|---|---|---|
| `false` | `false` | Always offline |
| `false` | `true` | Offline first; if `tone: "unknown"`, retry online. Falls back to offline on error. |
| `true` | — | Online first; falls back to offline on any error. |

---

## Brand Assets

<div align="center">
  <img src="./assets/brand/pathbox-wordmark.svg" alt="PathBox wordmark" height="52"/>
</div>

<br/>

Vector assets are in [`assets/brand/`](./assets/brand/):

| File | Use |
|---|---|
| `pathbox-banner.svg` | README / repository header |
| `pathbox-wordmark.svg` | Horizontal lockup — docs, presentations |
| `pathbox-mark.svg` | Square icon — favicons, app icons, avatars |

**Brand colors**

| Token | Hex | Use |
|---|---|---|
| Crimson | `#e0475c` | Primary accent, FAB, nodes |
| Crimson dark | `#c01e38` | Hover states, gradients |
| Background | `#0f0f12` | Dark surface |
| Text | `#e8e8e8` | Primary text |
| Muted | `#606060` | Secondary / label text |

---

## License

<div align="center">
  <img src="./assets/brand/pathbox-mark.svg" alt="PathBox" width="40"/>
</div>

<br/>

PathBox Source Available License v1.0 — see [LICENSE](LICENSE) for full terms.

**Free** for open source projects, personal use, education, and evaluation — with attribution and contribution of modifications back to the main repository.

**Commercial use** (any for-profit or revenue-supporting deployment) requires a purchased license:

| Tier | Scope | Transferable |
|---|---|---|
| Monthly | Single application, active subscription | No |
| Lifetime | Single application, perpetual + 12-month updates | No |

**[Purchase a commercial license →](https://duskwire.lemonsqueezy.com)**

Questions or enterprise arrangements: mikemcmillin@gmail.com
