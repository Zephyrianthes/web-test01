import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

const now = () => new Date().toISOString();

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  createdAt: text("created_at").$defaultFn(now).notNull(),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").$defaultFn(() => "active").notNull(),
  createdAt: text("created_at").$defaultFn(now).notNull(),
});

export const contentItems = sqliteTable("content_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  title: text("title").notNull(),
  topic: text("topic"),
  body: text("body").$defaultFn(() => ""),
  status: text("status").$defaultFn(() => "draft").notNull(),
  version: integer("version").$defaultFn(() => 1).notNull(),
  createdAt: text("created_at").$defaultFn(now).notNull(),
  updatedAt: text("updated_at").$defaultFn(now).notNull(),
});

export const apiKeys = sqliteTable("api_keys", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(), // claude | openai | deepseek
  apiKey: text("api_key").notNull(),
  updatedAt: text("updated_at").$defaultFn(now).notNull(),
});

export const agentWorkflows = sqliteTable("agent_workflows", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  contentId: integer("content_id")
    .notNull()
    .references(() => contentItems.id, { onDelete: "cascade" }),
  agentType: text("agent_type").notNull(),
  modelProvider: text("model_provider").$defaultFn(() => "claude").notNull(),
  input: text("input"),
  output: text("output"),
  status: text("status").$defaultFn(() => "pending").notNull(),
  createdAt: text("created_at").$defaultFn(now).notNull(),
});
