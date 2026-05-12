import { Router, Response } from "express";
import { z } from "zod";
import { db, schema } from "../db";
import { eq, desc, and } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { runWorkflow } from "../agents/orchestrator";
import { ProviderType, ProviderConfig } from "../llm/factory";

const router = Router();
router.use(authMiddleware);

// List content items for a project
router.get("/", async (req: AuthRequest, res: Response) => {
  const projectId = parseInt(req.query.projectId as string);
  if (!projectId) {
    return res.status(400).json({ error: "缺少 projectId 参数" });
  }

  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, projectId))
    .limit(1);

  if (!project || project.userId !== req.userId) {
    return res.status(404).json({ error: "项目不存在" });
  }

  const items = await db
    .select()
    .from(schema.contentItems)
    .where(eq(schema.contentItems.projectId, projectId))
    .orderBy(desc(schema.contentItems.createdAt));

  return res.json(items);
});

// Create content item
router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { projectId, type, title, topic } = z
      .object({
        projectId: z.number(),
        type: z.enum(["article", "blog", "social"]),
        title: z.string().min(1, "标题不能为空"),
        topic: z.string().optional(),
      })
      .parse(req.body);

    const [project] = await db
      .select()
      .from(schema.projects)
      .where(eq(schema.projects.id, projectId))
      .limit(1);

    if (!project || project.userId !== req.userId) {
      return res.status(404).json({ error: "项目不存在" });
    }

    const [item] = await db
      .insert(schema.contentItems)
      .values({
        projectId,
        type,
        title,
        topic: topic || title,
      })
      .returning();

    return res.status(201).json(item);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    console.error("创建内容错误:", err);
    return res.status(500).json({ error: "服务器内部错误" });
  }
});

// Get content detail with workflow history
router.get("/:id", async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);

  const [item] = await db
    .select()
    .from(schema.contentItems)
    .where(eq(schema.contentItems.id, id))
    .limit(1);

  if (!item) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, item.projectId))
    .limit(1);

  if (!project || project.userId !== req.userId) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const workflows = await db
    .select()
    .from(schema.agentWorkflows)
    .where(eq(schema.agentWorkflows.contentId, id))
    .orderBy(schema.agentWorkflows.id);

  return res.json({ item, workflows });
});

// Start/resume workflow
router.post("/:id/workflow", async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const { modelProvider } = z
    .object({
      modelProvider: z.enum(["claude", "openai", "deepseek"]).default("claude"),
    })
    .parse(req.body);

  const [item] = await db
    .select()
    .from(schema.contentItems)
    .where(eq(schema.contentItems.id, id))
    .limit(1);

  if (!item) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, item.projectId))
    .limit(1);

  if (!project || project.userId !== req.userId) {
    return res.status(404).json({ error: "内容不存在" });
  }

  // Fetch user's API key for the selected provider
  const [savedKey] = await db
    .select()
    .from(schema.apiKeys)
    .where(
      and(
        eq(schema.apiKeys.userId, req.userId!),
        eq(schema.apiKeys.provider, modelProvider)
      )
    )
    .limit(1);

  const providerConfig: ProviderConfig = {
    type: modelProvider as ProviderType,
    apiKey: savedKey?.apiKey,
  };

  try {
    const result = await runWorkflow(
      id,
      item.topic || item.title,
      item.type,
      providerConfig
    );
    return res.json(result);
  } catch (error: any) {
    console.error("工作流执行错误:", error);
    return res.status(500).json({ error: error.message || "工作流执行失败" });
  }
});

// Update content
router.patch("/:id", async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const { title, body } = z
    .object({
      title: z.string().optional(),
      body: z.string().optional(),
    })
    .parse(req.body);

  const [item] = await db
    .select()
    .from(schema.contentItems)
    .where(eq(schema.contentItems.id, id))
    .limit(1);

  if (!item) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, item.projectId))
    .limit(1);

  if (!project || project.userId !== req.userId) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const [updated] = await db
    .update(schema.contentItems)
    .set({
      ...(title !== undefined && { title }),
      ...(body !== undefined && { body }),
      version: item.version + 1,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(schema.contentItems.id, id))
    .returning();

  return res.json(updated);
});

// Update status (publish)
router.patch("/:id/status", async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);
  const { status } = z
    .object({
      status: z.enum(["draft", "review", "published"]),
    })
    .parse(req.body);

  const [item] = await db
    .select()
    .from(schema.contentItems)
    .where(eq(schema.contentItems.id, id))
    .limit(1);

  if (!item) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, item.projectId))
    .limit(1);

  if (!project || project.userId !== req.userId) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const [updated] = await db
    .update(schema.contentItems)
    .set({ status, updatedAt: new Date().toISOString() })
    .where(eq(schema.contentItems.id, id))
    .returning();

  return res.json(updated);
});

// Delete content
router.delete("/:id", async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id);

  const [item] = await db
    .select()
    .from(schema.contentItems)
    .where(eq(schema.contentItems.id, id))
    .limit(1);

  if (!item) {
    return res.status(404).json({ error: "内容不存在" });
  }

  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, item.projectId))
    .limit(1);

  if (!project || project.userId !== req.userId) {
    return res.status(404).json({ error: "内容不存在" });
  }

  await db.delete(schema.contentItems).where(eq(schema.contentItems.id, id));
  return res.json({ success: true });
});

export default router;
