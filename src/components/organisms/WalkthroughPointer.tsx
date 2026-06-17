import { useLayoutEffect, useRef, useState } from "react";
import type { WalkthroughStep } from "../../types";

type Arrow = "top" | "bottom" | "left" | "right" | "none";

type HighlightRect = { top: number; left: number; width: number; height: number };

interface Props {
  step: WalkthroughStep;
  stepNumber: number;
  totalSteps: number;
  onNext: () => void;
  onStop: () => void;
}

const MARGIN = 12;
const GAP = 10;
const HIGHLIGHT_PAD = 6;

/**
 * Viewport-clamped pointer bubble that highlights the field for the current
 * guided-walkthrough step. Position is derived from the target element's
 * bounding rect and re-measured on scroll/resize so it tracks the field as
 * the page moves. Falls back to floating bottom-center if `step.fieldSelector`
 * doesn't resolve to an element.
 */
export function WalkthroughPointer({ step, stepNumber, totalSteps, onNext, onStop }: Props) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [arrow, setArrow] = useState<Arrow>("none");
  const [highlight, setHighlight] = useState<HighlightRect | null>(null);

  useLayoutEffect(() => {
    const target = step.fieldSelector ? document.querySelector(step.fieldSelector) : null;

    target?.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });

    function reposition() {
      const bubble = bubbleRef.current;
      if (!bubble) return;
      const bw = bubble.offsetWidth;
      const bh = bubble.offsetHeight;

      if (!target) {
        setArrow("none");
        setHighlight(null);
        setPos({
          top: window.innerHeight - bh - MARGIN * 2,
          left: window.innerWidth / 2 - bw / 2,
        });
        return;
      }

      const rect = target.getBoundingClientRect();
      setHighlight({
        top: rect.top - HIGHLIGHT_PAD,
        left: rect.left - HIGHLIGHT_PAD,
        width: rect.width + HIGHLIGHT_PAD * 2,
        height: rect.height + HIGHLIGHT_PAD * 2,
      });

      const placement = step.placement ?? "bottom";
      let resolved: Arrow = placement;
      let top = 0;
      let left = 0;

      if (placement === "bottom" || placement === "top") {
        resolved = placement === "bottom" && rect.bottom + GAP + bh <= window.innerHeight - MARGIN
          ? "bottom"
          : rect.top - GAP - bh >= MARGIN
          ? "top"
          : "bottom";
        top = resolved === "bottom" ? rect.bottom + GAP : rect.top - bh - GAP;
        left = rect.left + rect.width / 2 - bw / 2;
      } else {
        resolved = placement === "right" && rect.right + GAP + bw <= window.innerWidth - MARGIN
          ? "right"
          : rect.left - GAP - bw >= MARGIN
          ? "left"
          : "right";
        left = resolved === "right" ? rect.right + GAP : rect.left - bw - GAP;
        top = rect.top + rect.height / 2 - bh / 2;
      }

      top = Math.min(Math.max(top, MARGIN), window.innerHeight - bh - MARGIN);
      left = Math.min(Math.max(left, MARGIN), window.innerWidth - bw - MARGIN);

      setArrow(resolved);
      setPos({ top, left });
    }

    reposition();
    const lateMeasure = setTimeout(reposition, 50);
    const scrollSettle = setTimeout(reposition, 400);
    window.addEventListener("scroll", reposition, { capture: true, passive: true });
    window.addEventListener("resize", reposition);
    return () => {
      clearTimeout(lateMeasure);
      clearTimeout(scrollSettle);
      window.removeEventListener("scroll", reposition, { capture: true });
      window.removeEventListener("resize", reposition);
    };
  }, [step]);

  const isLast = stepNumber === totalSteps - 1;

  return (
    <>
      {highlight && (
        <div
          className="walkthrough-pointer-highlight"
          style={{ top: highlight.top, left: highlight.left, width: highlight.width, height: highlight.height }}
          aria-hidden="true"
        />
      )}
      <div
        ref={bubbleRef}
        className={`walkthrough-pointer walkthrough-pointer-${arrow}${pos ? "" : " walkthrough-pointer-hidden"}`}
        style={pos ? { top: pos.top, left: pos.left } : undefined}
        role="dialog"
        aria-label={`Guided walkthrough, step ${stepNumber + 1} of ${totalSteps}`}
      >
        {arrow !== "none" && <div className="walkthrough-pointer-arrow" aria-hidden="true" />}
        <div className="walkthrough-pointer-step">Step {stepNumber + 1} of {totalSteps}</div>
        <div className="walkthrough-pointer-title">{step.title}</div>
        <div className="walkthrough-pointer-text" dangerouslySetInnerHTML={{ __html: step.text }} />
        <div className="walkthrough-pointer-actions">
          <button className="walkthrough-pointer-stop" onClick={onStop}>Stop</button>
          <button className="walkthrough-pointer-next" onClick={onNext}>{isLast ? "Done" : "Next"}</button>
        </div>
      </div>
    </>
  );
}
