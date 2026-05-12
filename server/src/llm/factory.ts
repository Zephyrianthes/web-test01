import { ClaudeProvider } from "./claude";
import { OpenAIProvider } from "./openai";
import { DeepSeekProvider } from "./deepseek";

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface LLMProvider {
  chat(systemPrompt: string, messages: Message[]): Promise<string>;
}

export type ProviderType = "claude" | "openai" | "deepseek";

export interface ProviderConfig {
  type: ProviderType;
  apiKey?: string;
}

export class LLMFactory {
  static create(config: ProviderConfig): LLMProvider {
    switch (config.type) {
      case "claude":
        return new ClaudeProvider(config.apiKey);
      case "openai":
        return new OpenAIProvider(config.apiKey);
      case "deepseek":
        return new DeepSeekProvider(config.apiKey);
      default:
        throw new Error(`Unknown LLM provider: ${config.type}`);
    }
  }
}
