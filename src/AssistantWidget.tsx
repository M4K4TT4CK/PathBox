import { useState, useRef, useEffect, useCallback } from "react";
import type { CSSProperties } from "react";
import { getWelcome, getResponse } from "./operator";
import {
  hasWalkthrough,
  getWalkthroughOffer,
  getWalkthroughStep,
  WALKTHROUGH_DONE_TEXT,
  WALKTHROUGH_STOPPED_TEXT,
  WALKTHROUGH_DISMISSED_TEXT,
  MAIN_MENU_CHIPS,
} from "./engine";
import type { AssistantConfig, BotResponse, ChatMessage, Message } from "./types";
import { onWalkthroughFieldComplete } from "./walkthroughBus";
import { onErrors } from "./errorBus";
import { dispatchFieldFill } from "./fieldBus";
import { playClick, playChime, playFailure, playSuccess, playUnknown, useSoundMuted } from "./sounds";
import { useIdleDetection } from "./hooks/useIdleDetection";
import { useWalkthroughToggle } from "./hooks/useWalkthroughToggle";
import { useDraggableFab } from "./hooks/useDraggableFab";
import { useResizablePanel } from "./hooks/useResizablePanel";
import { AssistantFAB } from "./components/organisms/AssistantFAB";
import { AssistantPanel } from "./components/organisms/AssistantPanel";
import { WalkthroughPointer } from "./components/organisms/WalkthroughPointer";

interface Props {
  config: AssistantConfig;
  onNavigate?: (screen: string) => void;
  screen?: string;
}

let _id = 0;
const nextId = () => ++_id;

const WALKTHROUGH_IDLE_MS = 20_000;
const WALKTHROUGH_PROMPT_KEY = "pathbox-walkthrough-prompted";

// Layout constants for drag/resize -- kept in sync by hand with the
// corresponding fixed values in pathbox.css's .chatbot-fab / .chatbot-panel.
const FAB_SIZE = 60;
const FAB_TO_PANEL_GAP = 12;
const SCREEN_EDGE_MARGIN = 8;
const PANEL_DEFAULT_SIZE = { width: 360, height: 560 };
const PANEL_MIN_SIZE = { width: 280, height: 360 };
function getPanelMaxSize() {
  return {
    // 480 (not the CSS default's 360 cap) so resize is an actual upgrade,
    // not just a way to shrink the panel.
    width: Math.min(480, window.innerWidth - 40),
    height: Math.min(820, window.innerHeight - 120),
  };
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

export function AssistantWidget({ config, onNavigate, screen }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [chips, setChips] = useState<string[]>([]);
  const [showTopics, setShowTopics] = useState(false);
  const [showTakeMeTo, setShowTakeMeTo] = useState(false);
  const [walkthroughStep, setWalkthroughStep] = useState<number | null>(null);
  const [walkthroughEnabled, setWalkthroughEnabled] = useWalkthroughToggle(screen, config.storageKeyPrefix);
  const [soundEnabled, toggleSound] = useSoundMuted(config.storageKeyPrefix);
  const [unread, setUnread] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const screenErrors = useRef<string[]>([]);
  const prevScreen = useRef<string | undefined>(undefined);
  const initialized = useRef(false);

  const idle = useIdleDetection(60_000);

  const sessionKey = `${config.storageKeyPrefix}session-messages`;
  const introducedKey = `${config.storageKeyPrefix}introduced`;

  // Relocate (drag the FAB anywhere on screen) and resize (drag a handle on
  // the panel) -- both persisted per-browser so a user's preferred layout
  // sticks across sessions.
  const fab = useDraggableFab(`${config.storageKeyPrefix}fab-position`);
  const panel = useResizablePanel(
    `${config.storageKeyPrefix}panel-size`,
    PANEL_DEFAULT_SIZE,
    PANEL_MIN_SIZE,
    getPanelMaxSize,
  );

  // Keyboard shortcut: ? or Ctrl+/ opens/closes the panel.
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;
      const isBareQuestion = e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey;
      const isCtrlSlash = (e.ctrlKey || e.metaKey) && e.key === "/";
      if (isBareQuestion || isCtrlSlash) {
        e.preventDefault();
        setOpen((v) => { if (!v) playChime(); else playClick(); return !v; });
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Detect screen navigation — refresh context chips, clear walkthrough state.
  useEffect(() => {
    if (prevScreen.current !== undefined && prevScreen.current !== screen) {
      if (open) {
        setChips(getWelcome(config, screen).chips ?? []);
      } else if (screen && config.screenWelcomeChips[screen]?.length) {
        setUnread(true);
      }
      setWalkthroughStep(null);
      screenErrors.current = [];
    }
    prevScreen.current = screen;
  }, [screen, open, config]);

  // Error bus — listen for validation errors on the current screen.
  useEffect(() => {
    return onErrors((evtScreen, errors) => {
      if (evtScreen !== screen) return;
      screenErrors.current = errors;
      if (errors.length > 0) {
        setUnread(true);
        if (open) {
          setMessages((prev) => [
            ...prev,
            { id: nextId(), role: "bot", text: `I noticed ${errors.length} issue${errors.length > 1 ? "s" : ""} on this screen. Want me to explain?` },
          ]);
          setChips(["Tell me what's wrong", ...config.defaultChips.slice(0, 2)]);
        }
      }
    });
  }, [screen, open, config.defaultChips]);

  // Persist conversation history to sessionStorage.
  useEffect(() => {
    if (messages.length > 0) {
      try { sessionStorage.setItem(sessionKey, JSON.stringify(messages)); } catch { /* quota/private */ }
    }
  }, [messages, sessionKey]);

  // Initialize welcome message when panel first opens; restore session if available.
  useEffect(() => {
    if (open && !initialized.current) {
      initialized.current = true;
      try {
        const saved = sessionStorage.getItem(sessionKey);
        if (saved) {
          const restored: ChatMessage[] = JSON.parse(saved);
          if (restored.length > 0) {
            setMessages(restored);
            setChips(config.defaultChips);
            playChime();
            return;
          }
        }
      } catch { /* ignore */ }

      const welcome: BotResponse = getWelcome(config, screen);
      let firstTimeChips = welcome.chips ?? [];
      try {
        if (!localStorage.getItem(introducedKey)) {
          firstTimeChips = [`What can ${config.branding.name} do?`, ...firstTimeChips];
          localStorage.setItem(introducedKey, "1");
        }
      } catch { /* private browsing */ }

      setMessages([{ id: nextId(), role: "bot", text: welcome.text }]);
      setChips(firstTimeChips);
      playChime();
    }
    if (open) {
      setUnread(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, config, screen, sessionKey, introducedKey]);

  // After ~20s idle on a screen with walkthrough steps, offer once per session.
  useEffect(() => {
    if (!screen || !hasWalkthrough(config, screen)) return;
    if (walkthroughStep !== null) return;
    if (sessionStorage.getItem(WALKTHROUGH_PROMPT_KEY)) return;

    let timer: ReturnType<typeof setTimeout>;

    function trigger() {
      sessionStorage.setItem(WALKTHROUGH_PROMPT_KEY, "1");
      const offer = getWalkthroughOffer(config);
      if (!initialized.current) {
        initialized.current = true;
        const welcome = getWelcome(config, screen);
        setMessages([
          { id: nextId(), role: "bot", text: welcome.text },
          { id: nextId(), role: "bot", text: offer.text },
        ]);
      } else {
        setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: offer.text }]);
      }
      setChips(offer.chips ?? []);
      setOpen(true);
      playChime();
    }

    function reset() {
      clearTimeout(timer);
      timer = setTimeout(trigger, WALKTHROUGH_IDLE_MS);
    }

    const events = ["mousemove", "mousedown", "keydown", "touchstart"];
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [screen, walkthroughStep, config]);

  // Auto-advance walkthrough when the host app reports a field was completed.
  useEffect(() => {
    if (!screen || !walkthroughEnabled) return;
    return onWalkthroughFieldComplete((evtScreen, completeKey) => {
      if (evtScreen !== screen) return;
      setWalkthroughStep((current) => {
        if (current === null) return current;
        const steps = config.walkthroughSteps[screen] ?? [];
        if (steps[current]?.completeKey !== completeKey) return current;
        const next = current + 1;
        const nextStep = getWalkthroughStep(config, screen, next);
        setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: nextStep.text }]);
        setChips(nextStep.chips ?? []);
        if (next >= steps.length) {
          setOpen(true);
          setWalkthroughEnabled(false);
          playSuccess();
          return null;
        }
        playChime();
        return next;
      });
    });
  }, [screen, walkthroughEnabled, config]);

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleFABClick = useCallback(() => {
    if (fab.justDraggedRef.current) return;
    setOpen((v) => { if (!v) playChime(); else playClick(); return !v; });
  }, [fab.justDraggedRef]);

  function toggleWalkthrough() {
    playClick();
    const next = !walkthroughEnabled;
    setWalkthroughEnabled(next);
    if (!next || !screen || !hasWalkthrough(config, screen)) {
      setWalkthroughStep(null);
      return;
    }
    setWalkthroughStep(0);
    const step = getWalkthroughStep(config, screen, 0);
    if (!initialized.current) {
      initialized.current = true;
      const welcome = getWelcome(config, screen);
      setMessages([
        { id: nextId(), role: "bot", text: welcome.text },
        { id: nextId(), role: "bot", text: step.text },
      ]);
    } else {
      setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: step.text }]);
    }
    setChips(step.chips ?? []);
    setOpen(false);
    playChime();
  }

  function copyMessage(msg: ChatMessage) {
    navigator.clipboard.writeText(stripHtml(msg.text)).then(() => {
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId(null), 1500);
    }).catch(() => {/* clipboard unavailable */});
  }

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    playClick();
    setChips([]);
    setInput("");
    setShowTopics(false);
    setShowTakeMeTo(false);
    setMessages((prev) => [...prev, { id: nextId(), role: "user", text: trimmed }]);
    setTyping(true);

    try {
      await new Promise((r) => setTimeout(r, 380));
      const lower = trimmed.toLowerCase();

      if (lower === "start walkthrough" && screen && hasWalkthrough(config, screen)) {
        setWalkthroughEnabled(true);
        setWalkthroughStep(0);
        const step = getWalkthroughStep(config, screen, 0);
        setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: step.text }]);
        setChips(step.chips ?? []);
        setOpen(false);
        playChime();
        return;
      }
      if (lower === "next" && walkthroughStep !== null && screen) {
        const next = walkthroughStep + 1;
        const step = getWalkthroughStep(config, screen, next);
        const totalSteps = config.walkthroughSteps[screen]?.length ?? 0;
        if (next < totalSteps) { setWalkthroughStep(next); playChime(); }
        else { setWalkthroughStep(null); setWalkthroughEnabled(false); setOpen(true); playSuccess(); }
        setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: step.text }]);
        setChips(step.chips ?? []);
        return;
      }
      if ((lower === "done" || lower === "stop walkthrough") && walkthroughStep !== null) {
        setWalkthroughStep(null);
        setWalkthroughEnabled(false);
        setOpen(true);
        const txt = lower === "done" ? WALKTHROUGH_DONE_TEXT : WALKTHROUGH_STOPPED_TEXT;
        setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: txt }]);
        setChips(MAIN_MENU_CHIPS);
        if (lower === "done") playSuccess(); else playChime();
        return;
      }
      if (lower === "not now" && walkthroughStep === null) {
        setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: WALKTHROUGH_DISMISSED_TEXT }]);
        setChips(MAIN_MENU_CHIPS);
        playChime();
        return;
      }
      if ((lower === "tell me what's wrong" || lower === "what's wrong") && screenErrors.current.length > 0) {
        const errorList = screenErrors.current.map((e) => `• ${e}`).join("<br/>");
        setMessages((prev) => [...prev, { id: nextId(), role: "bot" as const, text: `Here's what I found:<br/>${errorList}` }]);
        setChips(config.defaultChips);
        playChime();
        return;
      }

      const history: Message[] = messages.map(({ role, text: t }) => ({ role, text: t }));
      const response = await getResponse(config, trimmed, history, screen);

      setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: response.text }]);
      setChips(response.chips?.length ? response.chips : config.defaultChips);
      if (response.tone === "unknown") playUnknown(); else playChime();

      if (response.fillField && screen) {
        dispatchFieldFill(screen, response.fillField.fieldName, response.fillField.value);
      }

      config.onInteraction?.({
        timestamp: new Date().toISOString(),
        screen,
        userMessage: trimmed,
        botResponse: response.text,
        tone: response.tone,
      });

      if (response.navigate && onNavigate) {
        const targetScreen = response.navigate;
        setTimeout(() => {
          onNavigate(targetScreen);
          setTimeout(() => {
            const ctx = getWelcome(config, targetScreen);
            setMessages((prev) => [...prev, { id: nextId(), role: "bot", text: ctx.text }]);
            setChips(ctx.chips ?? []);
          }, 300);
        }, 600);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: nextId(), role: "bot", text: "Sorry, something went wrong. Please try again." },
      ]);
      playFailure();
    } finally {
      setTyping(false);
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────────

  // Panel position follows a dragged FAB (anchored just above it, same
  // right edge), clamped so it can never end up partially or fully
  // off-screen regardless of where the FAB was dropped. When the FAB is at
  // its default position, the panel just uses its default CSS anchor
  // (right: 20px, bottom: 106px) and this contributes no inline overrides.
  const panelPositionStyle: CSSProperties = {};
  if (fab.position) {
    const maxRight = Math.max(SCREEN_EDGE_MARGIN, window.innerWidth - panel.size.width - SCREEN_EDGE_MARGIN);
    const maxBottom = Math.max(SCREEN_EDGE_MARGIN, window.innerHeight - panel.size.height - SCREEN_EDGE_MARGIN);
    panelPositionStyle.right = Math.min(Math.max(fab.position.right, SCREEN_EDGE_MARGIN), maxRight);
    panelPositionStyle.bottom = Math.min(Math.max(fab.position.bottom + FAB_SIZE + FAB_TO_PANEL_GAP, SCREEN_EDGE_MARGIN), maxBottom);
    panelPositionStyle.left = "auto";
  }
  // CSS's max-width: min(360px, calc(100vw - 40px)) always wins over a
  // smaller inline `width`, per the box model -- so a custom width past
  // 360px was silently clamped back down without also overriding max-width
  // here (max-height has the equivalent default cap and needs the same).
  const panelSizeStyle: CSSProperties = panel.hasCustomSize
    ? { width: panel.size.width, height: panel.size.height, maxWidth: panel.size.width, maxHeight: panel.size.height }
    : {};

  return (
    <>
      <AssistantFAB
        open={open}
        idle={idle}
        unread={unread}
        name={config.branding.name}
        tagline={config.branding.tagline}
        onClick={handleFABClick}
        position={fab.position}
        isDragging={fab.isDragging}
        onPointerDown={fab.dragHandlers.onPointerDown}
        onResetPosition={fab.resetPosition}
      />

      {walkthroughEnabled && walkthroughStep !== null && screen && hasWalkthrough(config, screen) && (
        <WalkthroughPointer
          step={config.walkthroughSteps[screen][walkthroughStep]}
          stepNumber={walkthroughStep}
          totalSteps={config.walkthroughSteps[screen].length}
          onNext={() => send(walkthroughStep === config.walkthroughSteps[screen].length - 1 ? "done" : "next")}
          onStop={() => send("stop walkthrough")}
        />
      )}

      <AssistantPanel
        open={open}
        expanded={expanded}
        positionStyle={panelPositionStyle}
        sizeStyle={panelSizeStyle}
        hasCustomSize={panel.hasCustomSize}
        onResizeHandlePointerDown={(e) => panel.onResizeHandlePointerDown(e, panel.size)}
        onResetSize={panel.resetSize}
        config={config}
        messages={messages}
        typing={typing}
        chips={chips}
        input={input}
        copiedId={copiedId}
        showTopics={showTopics}
        showTakeMeTo={showTakeMeTo}
        screen={screen}
        walkthroughEnabled={walkthroughEnabled}
        soundEnabled={soundEnabled}
        inputRef={inputRef}
        onInputChange={setInput}
        onSend={send}
        onClose={() => { playClick(); setOpen(false); }}
        onToggleExpand={() => { playClick(); setExpanded((v) => !v); }}
        onToggleSound={() => { playClick(); toggleSound(); }}
        onToggleWalkthrough={toggleWalkthrough}
        onToggleTopics={() => { playClick(); setShowTopics((v) => !v); setShowTakeMeTo(false); }}
        onToggleTakeMeTo={() => { playClick(); setShowTakeMeTo((v) => !v); setShowTopics(false); }}
        onNavigate={onNavigate}
        onCopyMessage={copyMessage}
      />
    </>
  );
}
