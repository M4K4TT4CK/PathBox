// Lightweight pub/sub for form-autofill requests from PathBox.
// The host app calls onFieldFillRequest to register a handler; PathBox
// dispatches whenever it detects a "set X to Y" instruction (offline) or
// when the LLM backend returns a fillField response (online mode).
type FieldFillListener = (screen: string, fieldName: string, value: string) => void;

const listeners = new Set<FieldFillListener>();

/** Dispatched by AssistantWidget when a fill-field intent is detected. */
export function dispatchFieldFill(screen: string, fieldName: string, value: string): void {
  listeners.forEach((listener) => listener(screen, fieldName, value));
}

/** Register a handler to receive fill-field requests for any screen. */
export function onFieldFillRequest(listener: FieldFillListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
