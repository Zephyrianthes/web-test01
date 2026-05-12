import { LLMFactory, ProviderConfig } from "../llm/factory";
import { db, schema } from "../db";
import { eq } from "drizzle-orm";
import { runPlanner } from "./planner";
import { runResearcher } from "./researcher";
import { runWriter } from "./writer";
import { runEditor } from "./editor";
import { runSEO } from "./seo";

interface WorkflowStep {
  agentType: string;
  output: string;
  status: "completed" | "failed";
}

interface WorkflowResult {
  steps: WorkflowStep[];
  finalContent: string;
  seoReport: string;
}

async function saveAgentOutput(
  contentId: number,
  agentType: string,
  modelProvider: string,
  input: string,
  output: string,
  status: "completed" | "failed"
) {
  await db.insert(schema.agentWorkflows).values({
    contentId,
    agentType,
    modelProvider,
    input: input.slice(0, 2000),
    output: output.slice(0, 5000),
    status,
  });
}

async function runAgent(
  contentId: number,
  agentType: string,
  modelProvider: string,
  fn: () => Promise<string>,
  inputSummary: string
): Promise<string> {
  try {
    const output = await fn();
    await saveAgentOutput(contentId, agentType, modelProvider, inputSummary, output, "completed");
    return output;
  } catch (error: any) {
    await saveAgentOutput(contentId, agentType, modelProvider, inputSummary, error.message || "未知错误", "failed");
    throw error;
  }
}

export async function runWorkflow(
  contentId: number,
  topic: string,
  contentType: string,
  providerConfig: ProviderConfig
): Promise<WorkflowResult> {
  const llm = LLMFactory.create(providerConfig);
  const steps: WorkflowStep[] = [];

  // Step 1: Planner
  const planOutput = await runAgent(
    contentId, "planner", providerConfig.type,
    () => runPlanner(llm, topic, contentType),
    topic
  );
  steps.push({ agentType: "planner", output: planOutput, status: "completed" });

  // Step 2: Researcher
  const researchOutput = await runAgent(
    contentId, "researcher", providerConfig.type,
    () => runResearcher(llm, planOutput, topic),
    `基于策划方案进行深度研究。`
  );
  steps.push({ agentType: "researcher", output: researchOutput, status: "completed" });

  // Step 3: Writer
  const draftOutput = await runAgent(
    contentId, "writer", providerConfig.type,
    () => runWriter(llm, planOutput, researchOutput, topic, contentType),
    `基于策划和研究材料撰写全文。`
  );
  steps.push({ agentType: "writer", output: draftOutput, status: "completed" });

  // Step 4: Editor
  const editedOutput = await runAgent(
    contentId, "editor", providerConfig.type,
    () => runEditor(llm, draftOutput),
    `审校润色文章。`
  );
  steps.push({ agentType: "editor", output: editedOutput, status: "completed" });

  // Step 5: SEO
  const seoOutput = await runAgent(
    contentId, "seo", providerConfig.type,
    () => runSEO(llm, editedOutput, topic),
    `SEO优化分析。`
  );
  steps.push({ agentType: "seo", output: seoOutput, status: "completed" });

  await db
    .update(schema.contentItems)
    .set({
      body: editedOutput,
      status: "review",
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.contentItems.id, contentId));

  return {
    steps,
    finalContent: editedOutput,
    seoReport: seoOutput,
  };
}
