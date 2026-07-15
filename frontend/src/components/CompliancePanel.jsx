import { useState } from "react";
import { api } from "../api/client";
import ComplianceBadge from "./ComplianceBadge";

export default function CompliancePanel({ activeProject }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleAsk(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    try {
      const res = await api.askCompliance({
        jurisdiction: activeProject?.jurisdiction || "unspecified",
        question,
      });
      setAnswer(res);
    } catch (err) {
      setAnswer({ answer: `Error: ${err.message}`, sources: [], confidence: "low" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 40, maxWidth: 720 }}>
      <div className="mono-label">Compliance</div>
      <h1 style={{ fontSize: 28, marginTop: 6, marginBottom: 8 }}>Code + zoning lookup</h1>
      <p style={{ color: "var(--ink-soft)", fontSize: 14, marginBottom: 24 }}>
        Answers are grounded in retrieved code/zoning documents for{" "}
        <strong>{activeProject?.jurisdiction || "your project's jurisdiction"}</strong>
        — never generated from memory alone.
      </p>

      <form onSubmit={handleAsk} style={{ display: "flex", gap: 8, marginBottom: 24 }}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="e.g. What's the minimum rear setback for a 2-storey residential lot?"
          style={{
            flex: 1,
            border: "1px solid var(--border)",
            borderRadius: 4,
            padding: "12px 14px",
            fontSize: 14,
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            background: "var(--blueprint)",
            color: "white",
            border: "none",
            borderRadius: 4,
            padding: "0 20px",
            fontWeight: 500,
          }}
        >
          {loading ? "…" : "Ask"}
        </button>
      </form>

      {answer && (
        <div
          style={{
            background: "var(--paper-raised)",
            border: "1px solid var(--border)",
            borderLeft: "3px solid var(--redline)",
            borderRadius: 6,
            padding: 18,
          }}
        >
          <div style={{ marginBottom: 10 }}>
            <ComplianceBadge confidence={answer.confidence} />
          </div>
          <p style={{ fontSize: 14, lineHeight: 1.6 }}>{answer.answer}</p>
          {answer.sources?.length > 0 && (
            <div style={{ marginTop: 10, fontSize: 12, color: "var(--ink-soft)" }}>
              Sources: {answer.sources.join(", ")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
