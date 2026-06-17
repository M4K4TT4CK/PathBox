/**
 * sounds.ts
 *
 * Tiny UI sounds for PathBox, synthesized at runtime with the Web Audio API —
 * no bundled audio assets, no licensing concerns. Every sound shares the same
 * short envelope (quick attack, exponential decay) for a consistent theme.
 * Muting is persisted per host app under `${keyPrefix}sound-muted`.
 */

import { useCallback, useState } from "react";

type ToneType = OscillatorType;

type Tone = {
  freq: number;
  start: number;
  duration: number;
  type?: ToneType;
  gain?: number;
};

let ctx: AudioContext | null = null;
let muted = false;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function playTones(tones: Tone[]): void {
  if (muted) return;
  const audio = getContext();
  if (!audio) return;
  const now = audio.currentTime;
  for (const { freq, start, duration, type = "sine", gain = 0.08 } of tones) {
    const osc = audio.createOscillator();
    const env = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t0 = now + start;
    const t1 = t0 + duration;
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.008, duration / 4));
    env.gain.exponentialRampToValueAtTime(0.0001, t1);
    osc.connect(env);
    env.connect(audio.destination);
    osc.start(t0);
    osc.stop(t1 + 0.02);
  }
}

/** Small "dull but sharp" click for buttons, chips, and sent messages. */
export function playClick(): void {
  playTones([{ freq: 180, start: 0, duration: 0.045, type: "triangle", gain: 0.10 }]);
}

/** Short upward chirp — new bot message. */
export function playChime(): void {
  playTones([
    { freq: 740, start: 0, duration: 0.05, type: "sine", gain: 0.07 },
    { freq: 988, start: 0.05, duration: 0.08, type: "sine", gain: 0.07 },
  ]);
}

/** Ascending major arpeggio — positive outcome (e.g. walkthrough complete). */
export function playSuccess(): void {
  playTones([
    { freq: 523.25, start: 0, duration: 0.09, type: "sine", gain: 0.08 },
    { freq: 659.25, start: 0.09, duration: 0.09, type: "sine", gain: 0.08 },
    { freq: 783.99, start: 0.18, duration: 0.16, type: "sine", gain: 0.08 },
  ]);
}

/** Descending buzzy pair — something went wrong. */
export function playFailure(): void {
  playTones([
    { freq: 392.0, start: 0, duration: 0.12, type: "sawtooth", gain: 0.05 },
    { freq: 277.18, start: 0.12, duration: 0.2, type: "sawtooth", gain: 0.05 },
  ]);
}

/** Flat, wobbly pair — assistant isn't confident about the match. */
export function playUnknown(): void {
  playTones([
    { freq: 440, start: 0, duration: 0.1, type: "sine", gain: 0.06 },
    { freq: 415, start: 0.1, duration: 0.12, type: "sine", gain: 0.06 },
  ]);
}

function storageKey(keyPrefix: string): string {
  return `${keyPrefix}sound-muted`;
}

function readStoredMuted(keyPrefix: string): boolean {
  try {
    return localStorage.getItem(storageKey(keyPrefix)) === "true";
  } catch {
    return false;
  }
}

/** Per-browser sound on/off, persisted under `${keyPrefix}sound-muted` (default on). */
export function useSoundMuted(keyPrefix: string): [boolean, () => void] {
  const [enabled, setEnabled] = useState<boolean>(() => {
    muted = readStoredMuted(keyPrefix);
    return !muted;
  });

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      muted = !next;
      try {
        localStorage.setItem(storageKey(keyPrefix), String(muted));
      } catch {
        // localStorage unavailable — preference won't persist, sound still toggles for this session.
      }
      return next;
    });
  }, [keyPrefix]);

  return [enabled, toggle];
}
