import { useState } from "react";

interface Props {
  body: string;
  onSave: (body: string) => Promise<void>;
}

export default function ContentEditor({ body, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(body);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(value);
      setEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <div className="bg-white rounded-xl shadow-sm border">
        <div className="px-4 py-3 border-b flex items-center justify-between">
          <h3 className="font-medium text-gray-900 text-sm">最终内容</h3>
          <button
            onClick={() => {
              setValue(body);
              setEditing(true);
            }}
            className="text-sm text-indigo-600 hover:underline"
          >
            编辑
          </button>
        </div>
        <div className="p-4">
          {body ? (
            <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
              {body}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">尚无内容</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <h3 className="font-medium text-gray-900 text-sm">编辑内容</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing(false)}
            className="text-sm px-3 py-1 border rounded-lg hover:bg-gray-50"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="text-sm px-3 py-1 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? "保存中..." : "保存"}
          </button>
        </div>
      </div>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full min-h-[300px] p-4 outline-none resize-y text-sm font-mono"
      />
    </div>
  );
}
