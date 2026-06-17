/**
 * Per-screen guided walkthrough toggle, persisted in localStorage under
 * `${keyPrefix}${screen}` (default off).
 */
export declare function useWalkthroughToggle(screen: string | undefined, keyPrefix: string): [boolean, (next: boolean) => void];
