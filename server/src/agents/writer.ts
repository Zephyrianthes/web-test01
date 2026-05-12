import { LLMProvider } from "../llm/factory";

const SYSTEM_PROMPT = `你是一位资深内容创作者，擅长撰写高质量的文章、博客和社交媒体内容。你的写作风格生动、专业、有深度。

请根据策划方案和研究材料，撰写完整的内容。要求：

1. 开篇有力，快速抓住读者注意力
2. 结构清晰，段落之间有自然的过渡
3. 语言生动但不浮夸，专业但不晦涩
4. 适当融入研究材料中的数据和案例
5. 每个章节都有实质内容
6. 结尾有总结和行动号召（如适用）

输出完整的文章正文，使用 Markdown 格式。`;

export async function runWriter(
  llm: LLMProvider,
  planOutput: string,
  researchOutput: string,
  topic: string,
  contentType: string
): Promise<string> {
  return llm.chat(SYSTEM_PROMPT, [
    {
      role: "user",
      content: `请撰写一篇完整的${contentType}内容。\n\n主题：${topic}\n\n策划方案：\n${planOutput}\n\n研究材料：\n${researchOutput}`,
    },
  ]);
}
