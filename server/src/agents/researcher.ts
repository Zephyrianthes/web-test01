import { LLMProvider } from "../llm/factory";

const SYSTEM_PROMPT = `你是一位资深内容研究员。你的任务是根据策划方案进行深入研究，收集和整理相关资料、数据、案例和引用。

请按以下结构输出：

## 核心事实与数据
- 关键统计数据（标注来源类型）
- 行业趋势分析
- 相关研究成果

## 案例库
- 2-3个典型案例
- 案例背景、做法、效果
- 可借鉴的经验教训

## 引用材料
- 可引用的专家观点
- 相关理论框架
- 对比分析素材

## 补充建议
- 值得深入的角度
- 潜在的数据缺口
- 进一步研究的方向

请确保材料丰富、数据准确、引用规范。`;

export async function runResearcher(
  llm: LLMProvider,
  planOutput: string,
  topic: string
): Promise<string> {
  return llm.chat(SYSTEM_PROMPT, [
    {
      role: "user",
      content: `基于以下策划方案，进行深入研究：\n\n主题：${topic}\n\n策划方案：\n${planOutput}`,
    },
  ]);
}
