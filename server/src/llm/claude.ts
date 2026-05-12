import Anthropic from "@anthropic-ai/sdk";
import { LLMProvider, Message } from "./factory";

export class ClaudeProvider implements LLMProvider {
  private client: Anthropic;

  constructor(apiKey?: string) {
    this.client = new Anthropic({
      apiKey: apiKey || process.env.ANTHROPIC_API_KEY || "",
    });
  }

  async chat(
    systemPrompt: string,
    messages: Message[]
  ): Promise<string> {
    const response = await this.client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: systemPrompt,
      messages: messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });

    const block = response.content[0];
    if (block.type === "text") {
      return block.text;
    }
    return "";
  }
}
