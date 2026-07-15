import { useState } from "react";
import { api } from "../api/client";

export default function ProjectDashboard({ projects, refreshProjects }) {
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [creating, setCreating] = useState(false);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      await api.createProject({ name, location, jurisdiction });
      setName("");
      setLocation("");
      setJurisdiction("");
      refreshProjects();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  }

  return (
    <div style={{ padding: 40, maxWidth: 780 }}>
      <div className="mono-label">Workspace / Projects</div>
      <h1 style={{ fontSize: 32, marginTop: 8, marginBottom: 28 }}>Your projects</h1>

      <form
        onSubmit={handleCreate}
        style={{
          background: "var(--paper-raised)",
          border: "1px solid var(--border)",
          borderRadius: 6,
          padding: 20,
          marginBottom: 32,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
        }}
      >
        <input
          placeholder="Project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Site location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Jurisdiction (e.g. Lagos State, NG)"
          value={jurisdiction}
          onChange={(e) => setJurisdiction(e.target.value)}
          style={{ ...inputStyle, gridColumn: "span 2" }}
        />
        <button
          type="submit"
          disabled={creating}
          style={{
            gridColumn: "span 2",
            background: "var(--blueprint)",
            color: "white",
            border: "none",
            borderRadius: 4,
            padding: "10px 16px",
            fontWeight: 500,
          }}
        >
          {creating ? "Creating…" : "+ New project"}
        </button>
      </form>

      <div className="mono-label" style={{ marginBottom: 10 }}>
        {projects.length} project{projects.length !== 1 ? "s" : ""}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {projects.map((p) => (
          <div
            key={p.id}
            style={{
              background: "var(--paper-raised)",
              border: "1px solid var(--border)",
              borderRadius: 6,
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ fontSize: 13, color: "var(--ink-soft)" }}>
                {p.location || "No location set"} · {p.jurisdiction || "Jurisdiction unset"}
              </div>
            </div>
            <span
              className="mono-label"
              style={{
                background: "var(--grid-line)",
                padding: "4px 8px",
                borderRadius: 3,
              }}
            >
              {p.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const inputStyle = {
  border: "1px solid var(--border)",
  borderRadius: 4,
  padding: "10px 12px",
  fontFamily: "var(--font-body)",
  fontSize: 14,
  background: "white",
};
