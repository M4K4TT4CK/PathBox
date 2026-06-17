import type { WalkthroughStep } from "./types";
type Props = {
    step: WalkthroughStep;
    stepNumber: number;
    totalSteps: number;
    onNext: () => void;
    onStop: () => void;
};
/**
 * Viewport-clamped pointer bubble that highlights the field for the current
 * guided-walkthrough step. Position is derived from the target element's
 * bounding rect and re-measured on scroll/resize so it tracks the field as
 * the page moves. Falls back to floating bottom-center if `step.fieldSelector`
 * doesn't resolve to an element.
 */
export declare function WalkthroughPointer({ step, stepNumber, totalSteps, onNext, onStop }: Props): import("react").JSX.Element;
export {};
