import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";
import { Project, ContentItem } from "../types";
import { Plus, ArrowLeft, FileText, Trash2 } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  article: "长文",
  blog: "博客",
  social: "社交媒体",
};

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-gray-100 text-gray-600",
  review: "bg-yellow-100 text-yellow-700",
  published: "bg-green-100 text-green-700",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "草稿",
  review: "待审核",
  published: "已发布",
};

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("article");

  useEffect(() => {
    loadData();
  }, [id]);

  const loadData = async () => {
    try {
      const [p, c] = await Promise.all([
        api.getProject(parseInt(id!)),
        api.getContents(parseInt(id!)),
      ]);
      setProject(p);
      setContents(c);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!title.trim()) return;
    try {
      await api.createContent({
        projectId: parseInt(id!),
        type,
        title,
        topic: topic || undefined,
      });
      setShowCreate(false);
      setTitle("");
      setTopic("");
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (contentId: number) => {
    if (!confirm("确定删除此内容？")) return;
    try {
      await api.deleteContent(contentId);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <p className="text-gray-500">加载中...</p>;
  }

  if (!project) {
    return <p className="text-gray-500">项目不存在</p>;
  }

  return (
    <div>
      <Link
        to="/"
        className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        返回仪表盘
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
          {project.description && (
            <p className="text-gray-500 mt-1">{project.description}</p>
          )}
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          新建内容
        </button>
      </div>

      {showCreate && (
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">创建新内容</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="内容标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="text"
              placeholder="创作主题（可选，用于指导 AI 创作）"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                内容类型
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="article">长文文章</option>
                <option value="blog">博客</option>
                <option value="social">社交媒体</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleCreate}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium"
              >
                创建
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {contents.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">此项目还没有内容，点击按钮创建</p>
        </div>
      ) : (
        <div className="space-y-3">
          {contents.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-xl shadow-sm border p-4 flex items-center justify-between"
            >
              <div className="flex-1 min-w-0">
                <Link
                  to={`/content/${c.id}`}
                  className="font-medium text-gray-900 hover:text-indigo-600 transition-colors"
                >
                  {c.title}
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-400">
                    {TYPE_LABELS[c.type] || c.type}
                  </span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLES[c.status]}`}
                  >
                    {STATUS_LABELS[c.status]}
                  </span>
                  <span className="text-xs text-gray-400">v{c.version}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <Link
                  to={`/content/${c.id}`}
                  className="px-3 py-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-sm hover:bg-indigo-100 transition-colors"
                >
                  {c.status === "draft" ? "开始创作" : "查看"}
                </Link>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
