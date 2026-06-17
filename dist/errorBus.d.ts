type ErrorListener = (screen: string, errors: string[]) => void;
/** Call this from a form page whenever its validation errors change. */
export declare function reportErrors(screen: string, errors: string[]): void;
export declare function onErrors(listener: ErrorListener): () => void;
export {};
