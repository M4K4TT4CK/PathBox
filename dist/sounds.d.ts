/**
 * sounds.ts
 *
 * Tiny UI sounds for PathBox, synthesized at runtime with the Web Audio API —
 * no bundled audio assets, no licensing concerns. Every sound shares the same
 * short envelope (quick attack, exponential decay) for a consistent theme.
 * Muting is persisted per host app under `${keyPrefix}sound-muted`.
 */
/** Small "dull but sharp" click for buttons, chips, and sent messages. */
export declare function playClick(): void;
/** Short upward chirp — new bot message. */
export declare function playChime(): void;
/** Ascending major arpeggio — positive outcome (e.g. walkthrough complete). */
export declare function playSuccess(): void;
/** Descending buzzy pair — something went wrong. */
export declare function playFailure(): void;
/** Flat, wobbly pair — assistant isn't confident about the match. */
export declare function playUnknown(): void;
/** Per-browser sound on/off, persisted under `${keyPrefix}sound-muted` (default on). */
export declare function useSoundMuted(keyPrefix: string): [boolean, () => void];
