import OpenAI from "openai";
import { LLMProvider, Message } from "./factory";

export class OpenAIProvider implements LLMProvider {
  private client: OpenAI;

  constructor(apiKey?: string, baseURL?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.OPENAI_API_KEY || "",
      baseURL: baseURL,
    });
  }

  async chat(
    systemPrompt: string,
    messages: Message[]
  ): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((m) => ({
          role: m.role as "user" | "assistant",
          content: m.content,
        })),
      ],
      max_tokens: 4096,
    });

    return response.choices[0]?.message?.content || "";
  }
}
