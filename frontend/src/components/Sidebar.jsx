export default function Sidebar({ view, setView, projects, activeProject, setActiveProject, onLogout, isAdmin }) {
  const navItems = isAdmin
    ? [
        { key: "admin", label: "Admin Panel", mark: "00" },
        { key: "dashboard", label: "Projects", mark: "01" },
        { key: "chat", label: "Assistant", mark: "02" },
        { key: "compliance", label: "Code + Zoning", mark: "03" },
        { key: "aitools", label: "AI Tools", mark: "04" },
      ]
    : [
        { key: "dashboard", label: "Projects", mark: "01" },
        { key: "chat", label: "Assistant", mark: "02" },
        { key: "compliance", label: "Code + Zoning", mark: "03" },
        { key: "aitools", label: "AI Tools", mark: "04" },
      ];

  return (
    <aside
      style={{
        width: 260,
        borderRight: "1px solid var(--border)",
        background: "var(--paper-raised)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 20px",
      }}
    >
      <div style={{ marginBottom: 36 }}>
        <div className="mono-label" style={{ marginBottom: 4 }}>
          Architect AI
        </div>
        <h2 style={{ fontSize: 20 }}>Studio Workspace</h2>
      </div>

      <div style={{ marginBottom: 24 }}>
        <button
          onClick={onLogout}
          style={{
            background: "transparent",
            border: "1px solid var(--border)",
            borderRadius: 4,
            padding: "6px 14px",
            fontSize: 12,
            color: "var(--ink-soft)",
            width: "100%",
            textAlign: "left",
          }}
        >
          ← Sign out
        </button>
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => setView(item.key)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              background: view === item.key ? "var(--blueprint)" : "transparent",
              color: view === item.key ? "white" : "var(--ink)",
              border: "none",
              borderRadius: 4,
              textAlign: "left",
              fontSize: 14,
              fontWeight: 500,
            }}
          >
            <span className="mono-label" style={{ color: view === item.key ? "rgba(255,255,255,0.7)" : "var(--ink-soft)" }}>
              {item.mark}
            </span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ marginTop: 32, flex: 1, overflowY: "auto" }}>
        <div className="mono-label" style={{ marginBottom: 8 }}>
          Active Projects
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {projects.length === 0 && (
            <p style={{ fontSize: 13, color: "var(--ink-soft)" }}>
              No projects yet — create one from the Projects tab.
            </p>
          )}
          {projects.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveProject(p)}
              style={{
                background: activeProject?.id === p.id ? "var(--grid-line)" : "transparent",
                border: "none",
                borderLeft: activeProject?.id === p.id ? "2px solid var(--redline)" : "2px solid transparent",
                textAlign: "left",
                padding: "8px 10px",
                fontSize: 13,
                color: "var(--ink)",
                borderRadius: 2,
              }}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}