import { Router, Response } from "express";
import { z } from "zod";
import { db, schema } from "../db";
import { eq, desc } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(authMiddleware);

router.get("/", async (req: AuthRequest, res: Response) => {
  const projects = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.userId, req.userId!))
    .orderBy(desc(schema.projects.createdAt));

  return res.json(projects);
});

router.post("/", async (req: AuthRequest, res: Response) => {
  try {
    const { title, description } = z
      .object({
        title: z.string().min(1, "项目标题不能为空"),
        description: z.string().optional(),
      })
      .parse(req.body);

    const [project] = await db
      .insert(schema.projects)
      .values({
        userId: req.userId!,
        title,
        description: description || null,
      })
      .returning();

    return res.status(201).json(project);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    console.error("创建项目错误:", err);
    return res.status(500).json({ error: "服务器内部错误" });
  }
});

router.get("/:id", async (req: AuthRequest, res: Response) => {
  const [project] = await db
    .select()
    .from(schema.projects)
    .where(eq(schema.projects.id, parseInt(req.params.id)))
    .limit(1);

  if (!project || project.userId !== req.userId) {
    return res.status(404).json({ error: "项目不存在" });
  }

  return res.json(project);
});

export default router;
