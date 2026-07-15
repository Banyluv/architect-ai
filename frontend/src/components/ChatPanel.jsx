import { useState } from "react";
import { api } from "../api/client";

const TOOL_LABELS = {
  rag_compliance: "Code / Zoning lookup",
  render: "Render pipeline",
  massing: "Massing generator",
  cost_estimate: "Cost estimator",
  plan_reading: "Plan reader",
  general: null,
};

export default function ChatPanel({ activeProject }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim() || !activeProject) return;

    const userMessage = { role: "user", content: input };
    setMessages((m) => [...m, userMessage]);
    setInput("");
    setSending(true);

    try {
      const res = await api.sendChatMessage({
        project_id: activeProject.id,
        message: userMessage.content,
      });
      setMessages((m) => [
        ...m,
        { role: "assistant", content: res.reply, tool_used: res.tool_used, citations: res.citations },
      ]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: `Error reaching the assistant: ${err.message}`, isError: true },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", padding: 32 }}>
      <div className="mono-label">
        {activeProject ? `Project / ${activeProject.name}` : "No project selected"}
      </div>
      <h1 style={{ fontSize: 28, marginTop: 6, marginBottom: 20 }}>Assistant</h1>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          marginBottom: 16,
        }}
      >
        {messages.length === 0 && (
          <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>
            Ask about design ideas, code compliance, cost estimates, or upload a
            plan to analyze. Select a project on the left to begin.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div
              style={{
                maxWidth: "72%",
                background: m.role === "user" ? "var(--blueprint)" : "var(--paper-raised)",
                color: m.role === "user" ? "white" : "var(--ink)",
                border: m.role === "assistant" ? "1px solid var(--border)" : "none",
                borderLeft: m.role === "assistant" ? "3px solid var(--redline)" : "none",
                borderRadius: 6,
                padding: "12px 16px",
                fontSize: 14,
                lineHeight: 1.5,
              }}
            >
              {m.tool_used && TOOL_LABELS[m.tool_used] && (
                <div className="mono-label" style={{ color: "var(--redline)", marginBottom: 6 }}>
                  {TOOL_LABELS[m.tool_used]}
                </div>
              )}
              {m.content}
              {m.citations?.length > 0 && (
                <div style={{ marginTop: 8, fontSize: 12, color: "var(--ink-soft)" }}>
                  Sources: {m.citations.join(", ")}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={activeProject ? "Message the assistant…" : "Select a project first"}
          disabled={!activeProject}
          style={{
            flex: 1,
            border: "1px solid var(--border)",
            borderRadius: 4,
            padding: "12px 14px",
            fontSize: 14,
            background: "white",
          }}
        />
        <button
          type="submit"
          disabled={!activeProject || sending}
          style={{
            background: "var(--redline)",
            color: "white",
            border: "none",
            borderRadius: 4,
            padding: "0 20px",
            fontWeight: 500,
          }}
        >
          {sending ? "…" : "Send"}
        </button>
      </form>
    </div>
  );
}
