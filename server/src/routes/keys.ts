import { Router, Response } from "express";
import { z } from "zod";
import { db, schema } from "../db";
import { eq, and } from "drizzle-orm";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(authMiddleware);

// Get all keys for current user (masked)
router.get("/", async (req: AuthRequest, res: Response) => {
  const keys = await db
    .select({
      id: schema.apiKeys.id,
      provider: schema.apiKeys.provider,
      apiKey: schema.apiKeys.apiKey,
      updatedAt: schema.apiKeys.updatedAt,
    })
    .from(schema.apiKeys)
    .where(eq(schema.apiKeys.userId, req.userId!));

  const masked = keys.map((k) => ({
    ...k,
    apiKey: maskKey(k.apiKey),
    hasKey: true,
  }));

  // Fill in providers that don't have keys
  const existing = new Set(keys.map((k) => k.provider));
  const allProviders = ["claude", "openai", "deepseek"];
  for (const p of allProviders) {
    if (!existing.has(p)) {
      masked.push({
        id: 0,
        provider: p,
        apiKey: "",
        updatedAt: "",
        hasKey: false,
      });
    }
  }

  return res.json(masked);
});

// Save/update a key
router.put("/", async (req: AuthRequest, res: Response) => {
  try {
    const { provider, apiKey } = z
      .object({
        provider: z.enum(["claude", "openai", "deepseek"]),
        apiKey: z.string().min(1, "API Key 不能为空"),
      })
      .parse(req.body);

    const [existing] = await db
      .select()
      .from(schema.apiKeys)
      .where(
        and(
          eq(schema.apiKeys.userId, req.userId!),
          eq(schema.apiKeys.provider, provider)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(schema.apiKeys)
        .set({ apiKey, updatedAt: new Date().toISOString() })
        .where(eq(schema.apiKeys.id, existing.id));
    } else {
      await db.insert(schema.apiKeys).values({
        userId: req.userId!,
        provider,
        apiKey,
      });
    }

    return res.json({ success: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: err.errors[0].message });
    }
    console.error("保存密钥错误:", err);
    return res.status(500).json({ error: "服务器内部错误" });
  }
});

// Delete a key
router.delete("/:provider", async (req: AuthRequest, res: Response) => {
  const { provider } = req.params;
  if (!["claude", "openai", "deepseek"].includes(provider)) {
    return res.status(400).json({ error: "无效的 provider" });
  }

  await db
    .delete(schema.apiKeys)
    .where(
      and(
        eq(schema.apiKeys.userId, req.userId!),
        eq(schema.apiKeys.provider, provider)
      )
    );

  return res.json({ success: true });
});

function maskKey(key: string): string {
  if (key.length <= 8) return "****";
  return key.slice(0, 6) + "****" + key.slice(-4);
}

export default router;
