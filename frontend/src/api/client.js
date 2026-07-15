const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, {
    headers,
    ...options,
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`API error ${res.status}: ${detail}`);
  }
  return res.json();
}

export const api = {
  // Auth
  login: (data) => request("/auth/login", { method: "POST", body: JSON.stringify(data) }),
  signup: (data) => request("/auth/signup", { method: "POST", body: JSON.stringify(data) }),

  // Projects
  listProjects: () => request("/projects"),
  createProject: (data) =>
    request("/projects", { method: "POST", body: JSON.stringify(data) }),

  // Chat
  sendChatMessage: (data) =>
    request("/chat", { method: "POST", body: JSON.stringify(data) }),

  // Compliance
  askCompliance: (data) =>
    request("/compliance/ask", { method: "POST", body: JSON.stringify(data) }),

  // AI Tools - generic fetch for all tools endpoints
  _fetch: (path, options = {}) => {
    const token = localStorage.getItem("token");
    const url = `${API_URL}${path}`;
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return fetch(url, { headers, ...options });
  },

  // Convenience method for AI tools
  runTool: (toolPath, data) =>
    request(toolPath, { method: "POST", body: JSON.stringify(data) }),

  // Health check
  health: () => request("/health"),
};