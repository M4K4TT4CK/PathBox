// Lightweight pub/sub so form pages can report that a walkthrough target
// field was completed without threading callbacks through the host app.
type Listener = (screen: string, completeKey: string) => void;

const listeners = new Set<Listener>();

export function notifyWalkthroughFieldComplete(screen: string, completeKey: string): void {
  listeners.forEach((listener) => listener(screen, completeKey));
}

export function onWalkthroughFieldComplete(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
