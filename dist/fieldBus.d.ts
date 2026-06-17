type FieldFillListener = (screen: string, fieldName: string, value: string) => void;
/** Dispatched by AssistantWidget when a fill-field intent is detected. */
export declare function dispatchFieldFill(screen: string, fieldName: string, value: string): void;
/** Register a handler to receive fill-field requests for any screen. */
export declare function onFieldFillRequest(listener: FieldFillListener): () => void;
export {};
