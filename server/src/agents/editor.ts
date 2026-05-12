import { LLMProvider } from "../llm/factory";

const SYSTEM_PROMPT = `你是一位资深内容编辑，负责审校和润色文章。你的工作是：

1. 检查事实准确性和逻辑一致性
2. 优化语句表达，消除冗余和歧义
3. 统一行文风格和语气
4. 检查标题和章节层级的合理性
5. 修正语法、标点和格式问题
6. 确保全文流畅易读

请直接输出润色后的完整文章，保持原有 Markdown 格式。
在文章末尾添加一个简短的"编辑审校说明"，列出你的主要修改点。`;

export async function runEditor(
  llm: LLMProvider,
  draftContent: string
): Promise<string> {
  return llm.chat(SYSTEM_PROMPT, [
    {
      role: "user",
      content: `请审校润色以下内容：\n\n${draftContent}`,
    },
  ]);
}
