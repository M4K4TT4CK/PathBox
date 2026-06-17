// Lightweight pub/sub so host pages can report validation errors to PathBox
// without threading callbacks through the component tree.
// PathBox subscribes and offers to explain errors when they change.
type ErrorListener = (screen: string, errors: string[]) => void;

const listeners = new Set<ErrorListener>();

/** Call this from a form page whenever its validation errors change. */
export function reportErrors(screen: string, errors: string[]): void {
  listeners.forEach((listener) => listener(screen, errors));
}

export function onErrors(listener: ErrorListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
