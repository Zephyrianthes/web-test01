import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";
import { ContentItem, WorkflowStep } from "../types";
import { ArrowLeft, Play, Rocket } from "lucide-react";
import WorkflowProgress from "../components/WorkflowProgress";
import AgentCard from "../components/AgentCard";
import ContentEditor from "../components/ContentEditor";

export default function ContentWorkflow() {
  const { id } = useParams<{ id: string }>();
  const [item, setItem] = useState<ContentItem | null>(null);
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [running, setRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<string | null>(null);
  const [seoReport, setSeoReport] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [modelProvider, setModelProvider] = useState<"claude" | "openai" | "deepseek">("claude");

  const loadItem = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.getContent(parseInt(id));
      setItem(data.item);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadItem();
  }, [loadItem]);

  const startWorkflow = async () => {
    if (!id) return;
    setRunning(true);
    setSteps([]);
    setCurrentStep("planner");
    try {
      const result = await api.startWorkflow(parseInt(id), modelProvider);
      setSteps(result.steps);
      setCurrentStep(null);
      setSeoReport(result.seoReport || "");
      await loadItem();
    } catch (err: any) {
      console.error(err);
      alert("工作流执行失败: " + err.message);
    } finally {
      setRunning(false);
      setCurrentStep(null);
    }
  };

  const handlePublish = async () => {
    if (!id || !item) return;
    try {
      await api.updateStatus(parseInt(id), "published");
      await loadItem();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <p className="text-gray-500">加载中...</p>;
  }

  if (!item) {
    return <p className="text-gray-500">内容不存在</p>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        to={`/projects/${item.projectId}`}
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        返回项目
      </Link>

      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{item.title}</h1>
            {item.topic && item.topic !== item.title && (
              <p className="text-sm text-gray-500 mt-1">主题: {item.topic}</p>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xs text-gray-400">类型: {item.type}</span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  item.status === "published"
                    ? "bg-green-100 text-green-700"
                    : item.status === "review"
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {item.status === "draft" ? "草稿" : item.status === "review" ? "待审核" : "已发布"}
              </span>
            </div>
          </div>
        </div>

        <WorkflowProgress
          steps={steps}
          running={running}
          currentStep={currentStep}
        />

        <div className="mt-4 flex items-center gap-3">
          <select
            value={modelProvider}
            onChange={(e) =>
              setModelProvider(e.target.value as "claude" | "openai" | "deepseek")
            }
            className="px-3 py-1.5 border rounded-lg text-sm outline-none"
            disabled={running}
          >
            <option value="claude">Claude (Anthropic)</option>
            <option value="openai">GPT (OpenAI)</option>
            <option value="deepseek">DeepSeek</option>
          </select>

          <button
            onClick={startWorkflow}
            disabled={running}
            className="flex items-center gap-1 px-4 py-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors text-sm font-medium"
          >
            <Play className="w-4 h-4" />
            {running
              ? "执行中..."
              : steps.length > 0
              ? "重新执行"
              : "启动智能体流水线"}
          </button>

          {item.status === "review" && (
            <button
              onClick={handlePublish}
              className="flex items-center gap-1 px-4 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
            >
              <Rocket className="w-4 h-4" />
              发布
            </button>
          )}
        </div>
      </div>

      {steps.length > 0 && (
        <div className="space-y-2 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">
            智能体输出
          </h2>
          {steps.map((step) => (
            <AgentCard
              key={step.agentType}
              agentType={step.agentType}
              output={step.output}
            />
          ))}
        </div>
      )}

      <ContentEditor
        body={item.body}
        onSave={async (body: string) => {
          await api.updateContent(parseInt(id!), { body });
          await loadItem();
        }}
      />

      {seoReport && (
        <details className="mt-4 bg-white rounded-xl shadow-sm border p-4">
          <summary className="font-medium text-gray-900 cursor-pointer text-sm">
            SEO 优化建议
          </summary>
          <pre className="mt-3 text-sm text-gray-700 whitespace-pre-wrap font-sans leading-relaxed">
            {seoReport}
          </pre>
        </details>
      )}
    </div>
  );
}
