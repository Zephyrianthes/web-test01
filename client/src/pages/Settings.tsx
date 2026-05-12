import { useState, useEffect } from "react";
import { api } from "../api";
import { Key, Eye, EyeOff, Trash2, Save } from "lucide-react";

interface KeyInfo {
  id: number;
  provider: string;
  apiKey: string;
  updatedAt: string;
  hasKey: boolean;
}

const PROVIDER_LABELS: Record<string, string> = {
  claude: "Claude (Anthropic)",
  openai: "OpenAI (GPT)",
  deepseek: "DeepSeek",
};

const PROVIDER_DESCS: Record<string, string> = {
  claude: "在 https://console.anthropic.com 获取 API Key",
  openai: "在 https://platform.openai.com/api-keys 获取 API Key",
  deepseek: "在 https://platform.deepseek.com 获取 API Key",
};

export default function Settings() {
  const [keys, setKeys] = useState<KeyInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      const data = await api.getKeys();
      setKeys(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (provider: string) => {
    if (!inputValue.trim()) return;
    setSaving(true);
    try {
      await api.saveKey({ provider, apiKey: inputValue.trim() });
      setEditing(null);
      setInputValue("");
      loadKeys();
    } catch (err: any) {
      alert("保存失败: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (provider: string) => {
    if (!confirm(`确定删除 ${PROVIDER_LABELS[provider]} 的 API Key？`)) return;
    try {
      await api.deleteKey(provider);
      loadKeys();
    } catch (err: any) {
      alert("删除失败: " + err.message);
    }
  };

  const toggleShow = (provider: string) => {
    setShowKey((prev) => ({ ...prev, [provider]: !prev[provider] }));
  };

  if (loading) {
    return <p className="text-gray-500">加载中...</p>;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">API Key 设置</h1>
      <p className="text-gray-500 mb-6 text-sm">
        配置各 AI 模型的 API Key，Key 将安全存储在您的账号中，仅用于您的智能体工作流。
      </p>

      <div className="space-y-4">
        {keys.map((k) => (
          <div
            key={k.provider}
            className="bg-white rounded-xl shadow-sm border p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <Key className="w-5 h-5 text-indigo-500" />
              <div>
                <h3 className="font-medium text-gray-900">
                  {PROVIDER_LABELS[k.provider] || k.provider}
                </h3>
                <p className="text-xs text-gray-400">
                  {PROVIDER_DESCS[k.provider] || ""}
                </p>
              </div>
            </div>

            {k.hasKey && editing !== k.provider && (
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-gray-50 px-3 py-2 rounded-lg text-sm text-gray-600 font-mono">
                  {showKey[k.provider] ? k.apiKey.replace(/\*/g, "") : k.apiKey}
                </code>
                <button
                  onClick={() => toggleShow(k.provider)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                  title={showKey[k.provider] ? "隐藏" : "显示"}
                >
                  {showKey[k.provider] ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
                <button
                  onClick={() => {
                    setEditing(k.provider);
                    setInputValue("");
                  }}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  更换
                </button>
                <button
                  onClick={() => handleDelete(k.provider)}
                  className="p-2 text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {(editing === k.provider || !k.hasKey) && (
              <div className="flex gap-2">
                <input
                  type={showKey[k.provider] ? "text" : "password"}
                  placeholder={
                    k.hasKey ? "输入新 Key 以替换" : "粘贴 API Key"
                  }
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="flex-1 px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSave(k.provider);
                  }}
                />
                <button
                  onClick={() => handleSave(k.provider)}
                  disabled={saving || !inputValue.trim()}
                  className="flex items-center gap-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 text-sm font-medium"
                >
                  <Save className="w-4 h-4" />
                  {saving ? "保存中..." : "保存"}
                </button>
                {k.hasKey && (
                  <button
                    onClick={() => setEditing(null)}
                    className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
                  >
                    取消
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
