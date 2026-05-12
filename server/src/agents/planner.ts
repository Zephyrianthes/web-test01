import { LLMProvider } from "../llm/factory";

const SYSTEM_PROMPT = `你是一位资深内容策划专家。你的任务是根据用户提供的主题，制定详细的内容大纲和写作方案。

请按以下结构输出：

## 选题分析
- 目标受众分析
- 核心价值主张
- 内容差异化方向

## 内容大纲
- 标题建议（3个备选）
- 一级标题结构（4-6个章节）
- 每个章节的核心要点

## 写作策略
- 叙事风格建议
- 关键论据和数据需求
- 开篇和结尾策略

请确保输出结构清晰、逻辑严密、可执行性强。`;

export async function runPlanner(
  llm: LLMProvider,
  topic: string,
  contentType: string
): Promise<string> {
  return llm.chat(SYSTEM_PROMPT, [
    {
      role: "user",
      content: `请为以下内容制定策划方案：\n内容类型：${contentType}\n主题：${topic}`,
    },
  ]);
}
