export interface User {
  id: number;
  email: string;
  name: string;
}

export interface Project {
  id: number;
  userId: number;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
}

export interface ContentItem {
  id: number;
  projectId: number;
  type: "article" | "blog" | "social";
  title: string;
  topic: string | null;
  body: string;
  status: "draft" | "review" | "published";
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface AgentWorkflow {
  id: number;
  contentId: number;
  agentType: string;
  modelProvider: string;
  input: string | null;
  output: string | null;
  status: string;
  createdAt: string;
}

export interface WorkflowStep {
  agentType: string;
  output: string;
  status: "completed" | "failed";
}

export interface WorkflowResult {
  steps: WorkflowStep[];
  finalContent: string;
  seoReport: string;
}
