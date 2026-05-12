import OpenAI from "openai";
import { LLMProvider, Message } from "./factory";

export class DeepSeekProvider implements LLMProvider {
  private client: OpenAI;

  constructor(apiKey?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || process.env.DEEPSEEK_API_KEY || "",
      baseURL: "https://api.deepseek.com/v1",
    });
  }

  async chat(
    systemPrompt: string,
    messages: Message[]
  ): Promise<string> {
    const response = await this.client.chat.completions.create({
      model: "deepseek-chat",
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
