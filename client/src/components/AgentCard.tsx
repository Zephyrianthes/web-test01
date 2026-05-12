import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

const AGENT_NAMES: Record<string, string> = {
  planner: "选题策划 Agent",
  researcher: "资料研究 Agent",
  writer: "内容写作 Agent",
  editor: "审校润色 Agent",
  seo: "SEO优化 Agent",
};

interface Props {
  agentType: string;
  output: string;
}

export default function AgentCard({ agentType, output }: Props) {
  const [expanded, setExpanded] = useState(false);
  const displayName = AGENT_NAMES[agentType] || agentType;

  return (
    <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
      >
        <span className="font-medium text-gray-900 text-sm">{displayName}</span>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {expanded && (
        <div className="px-4 py-3 border-t bg-gray-50">
          <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}
