import "./pathbox.css";

/**
 * pathbox-widget — public surface.
 *
 * Usage:
 *   import { AssistantWidget } from "pathbox-widget";
 *   import "pathbox-widget/dist/pathbox.css";
 *   import { MY_CONFIG } from "./myPathBoxConfig";
 *
 *   <AssistantWidget config={MY_CONFIG} onNavigate={handleNav} screen={currentScreen} />
 *
 * Bus APIs (optional, for deeper host app integration):
 *   import { reportErrors, onFieldFillRequest, notifyWalkthroughFieldComplete } from "pathbox-widget";
 */

export { AssistantWidget } from "./AssistantWidget";

// Bus APIs — use these to connect PathBox to your host app's forms and routing.
export { reportErrors } from "./errorBus";
export { onFieldFillRequest, dispatchFieldFill } from "./fieldBus";
export { notifyWalkthroughFieldComplete, onWalkthroughFieldComplete } from "./walkthroughBus";

// Type exports — everything you need to write a config file.
export type {
  AuditEntry,
  AssistantConfig,
  AssistantMode,
  AssistantOperatorConfig,
  AssistantRequestContext,
  BotResponse,
  CommandGroup,
  ContextBoostRule,
  Message,
  NavIntent,
  Rule,
  WalkthroughStep,
} from "./types";
