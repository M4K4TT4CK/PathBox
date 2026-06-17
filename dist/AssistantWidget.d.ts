import type { AssistantConfig } from "./types";
interface Props {
    config: AssistantConfig;
    onNavigate?: (screen: string) => void;
    screen?: string;
}
export declare function AssistantWidget({ config, onNavigate, screen }: Props): import("react").JSX.Element;
export {};
