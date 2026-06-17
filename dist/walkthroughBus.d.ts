type Listener = (screen: string, completeKey: string) => void;
export declare function notifyWalkthroughFieldComplete(screen: string, completeKey: string): void;
export declare function onWalkthroughFieldComplete(listener: Listener): () => void;
export {};
