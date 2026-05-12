import { WorkflowStep } from "../types";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

const AGENT_NAMES: Record<string, string> = {
  planner: "选题策划",
  researcher: "资料研究",
  writer: "内容写作",
  editor: "审校润色",
  seo: "SEO优化",
};

interface Props {
  steps: WorkflowStep[];
  running: boolean;
  currentStep: string | null;
}

export default function WorkflowProgress({ steps, running, currentStep }: Props) {
  const agentTypes = ["planner", "researcher", "writer", "editor", "seo"];

  return (
    <div className="flex items-center gap-1">
      {agentTypes.map((type, i) => {
        const step = steps.find((s) => s.agentType === type);
        const isDone = step?.status === "completed";
        const isFailed = step?.status === "failed";
        const isCurrent = running && currentStep === type;

        return (
          <div key={type} className="flex items-center gap-1">
            <div
              className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium transition-colors ${
                isDone
                  ? "bg-green-100 text-green-700"
                  : isFailed
                  ? "bg-red-100 text-red-700"
                  : isCurrent
                  ? "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300"
                  : "bg-gray-100 text-gray-400"
              }`}
            >
              {isCurrent ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : isDone ? (
                <CheckCircle2 className="w-3 h-3" />
              ) : isFailed ? (
                <XCircle className="w-3 h-3" />
              ) : null}
              {AGENT_NAMES[type]}
            </div>
            {i < agentTypes.length - 1 && (
              <div
                className={`w-4 h-px ${
                  isDone ? "bg-green-300" : "bg-gray-200"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
