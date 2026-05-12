import { LLMProvider } from "../llm/factory";

const SYSTEM_PROMPT = `你是一位SEO优化专家。你的任务是对文章进行SEO优化建议。

请按以下结构输出：

## SEO 优化建议

### 标题优化
- 推荐的 SEO 标题（含核心关键词，60字符以内）
- 推荐的 Meta Description（150-160字符，含关键词和行动号召）

### 关键词策略
- 核心关键词列表
- 长尾关键词建议
- 关键词布局建议

### 内容优化
- 内链策略建议
- 结构化数据建议
- 可读性评分和改进建议

### 分发建议
- 适合发布的平台
- 社交媒体推广角度
- 二次传播切入点

请在分析后直接给出可执行的具体建议。`;

export async function runSEO(
  llm: LLMProvider,
  editedContent: string,
  topic: string
): Promise<string> {
  return llm.chat(SYSTEM_PROMPT, [
    {
      role: "user",
      content: `请为以下文章提供SEO优化建议：\n\n主题：${topic}\n\n文章内容：\n${editedContent}`,
    },
  ]);
}
