const BASE = "/api";

function token() {
  return localStorage.getItem("token") || "";
}

async function request(path: string, options: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token()}`,
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "请求失败");
  }
  return data;
}

export const api = {
  // Auth
  register: (body: { email: string; password: string; name: string }) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  // Projects
  getProjects: () => request("/projects"),

  createProject: (body: { title: string; description?: string }) =>
    request("/projects", { method: "POST", body: JSON.stringify(body) }),

  getProject: (id: number) => request(`/projects/${id}`),

  // Content
  getContents: (projectId: number) =>
    request(`/content?projectId=${projectId}`),

  createContent: (body: {
    projectId: number;
    type: string;
    title: string;
    topic?: string;
  }) => request("/content", { method: "POST", body: JSON.stringify(body) }),

  getContent: (id: number) => request(`/content/${id}`),

  startWorkflow: (id: number, modelProvider: string = "claude") =>
    request(`/content/${id}/workflow`, {
      method: "POST",
      body: JSON.stringify({ modelProvider }),
    }),

  updateContent: (id: number, body: { title?: string; body?: string }) =>
    request(`/content/${id}`, { method: "PATCH", body: JSON.stringify(body) }),

  updateStatus: (id: number, status: string) =>
    request(`/content/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  deleteContent: (id: number) =>
    request(`/content/${id}`, { method: "DELETE" }),

  // API Keys
  getKeys: () => request("/keys"),

  saveKey: (body: { provider: string; apiKey: string }) =>
    request("/keys", { method: "PUT", body: JSON.stringify(body) }),

  deleteKey: (provider: string) =>
    request(`/keys/${provider}`, { method: "DELETE" }),
};
