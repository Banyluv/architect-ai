import { useState, useEffect } from "react";
import { api } from "../api/client";

const cardStyle = {
  background: "var(--paper-raised)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  padding: "24px",
  boxShadow: "0 2px 12px rgba(28, 36, 48, 0.06)",
};

const statCardStyle = {
  ...cardStyle,
  textAlign: "center",
  flex: 1,
  minWidth: 160,
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: 16,
  marginBottom: 32,
};

const labelStyle = {
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  color: "var(--ink-soft)",
  marginBottom: 4,
};

const bigNumber = {
  fontSize: 36,
  fontWeight: 700,
  color: "var(--blueprint)",
  margin: 0,
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: 13,
};

const thStyle = {
  textAlign: "left",
  padding: "10px 14px",
  borderBottom: "2px solid var(--border)",
  fontSize: 11,
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  color: "var(--ink-soft)",
  fontWeight: 600,
};

const tdStyle = {
  padding: "10px 14px",
  borderBottom: "1px solid var(--border)",
  color: "var(--ink)",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    users: 0,
    projects: 0,
    organizations: 0,
    chatMessages: 0,
    apiCalls: 0,
  });
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [aiModels, setAiModels] = useState({});
  const [aiCatalog, setAiCatalog] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const token = localStorage.getItem("token");

      // Fetch projects, AI models catalog, and admin users
      const [projData, modelsRes, catalogRes] = await Promise.all([
        api.listProjects().catch(() => []),
        fetch("http://localhost:8000/api/v1/tools/models").then((r) =>
          r.ok ? r.json() : {}
        ),
        fetch("http://localhost:8000/api/v1/tools/catalog").then((r) =>
          r.ok ? r.json() : null
        ),
      ]);

      setProjects(Array.isArray(projData) ? projData : []);
      setAiModels(modelsRes.models || {});
      setAiCatalog(catalogRes);

      // Load all users via admin endpoint
      try {
        const res = await fetch("http://localhost:8000/api/v1/admin/users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const usersData = await res.json();
          const userList = Array.isArray(usersData) ? usersData : [];
          setUsers(userList);
          setStats({
            users: userList.length,
            projects: Array.isArray(projData) ? projData.length : 0,
            organizations: new Set(userList.map((u) => u.organization_id)).size,
            chatMessages: 0,
            apiCalls: 0,
          });
        }
      } catch {
        setStats((prev) => ({
          ...prev,
          projects: Array.isArray(projData) ? projData.length : 0,
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 32 }}>
        <p style={{ color: "var(--ink-soft)" }}>Loading admin dashboard...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 32 }}>
      <div style={{ marginBottom: 32 }}>
        <div className="mono-label" style={{ marginBottom: 4 }}>
          ADMIN PANEL
        </div>
        <h2 style={{ fontSize: 28, margin: 0 }}>System Overview</h2>
      </div>

      <div style={gridStyle}>
        <div style={statCardStyle}>
          <div style={labelStyle}>Total Users</div>
          <p style={bigNumber}>{stats.users}</p>
        </div>
        <div style={statCardStyle}>
          <div style={labelStyle}>Organizations</div>
          <p style={bigNumber}>{stats.organizations}</p>
        </div>
        <div style={statCardStyle}>
          <div style={labelStyle}>Projects</div>
          <p style={bigNumber}>{stats.projects}</p>
        </div>
        <div style={statCardStyle}>
          <div style={labelStyle}>AI Tools Active</div>
          <p style={bigNumber}>
            {Object.keys(aiModels).length}
          </p>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {["overview", "users", "projects", "models", "settings"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "8px 16px",
              border: "1px solid var(--border)",
              borderRadius: 4,
              background: activeTab === tab ? "var(--blueprint)" : "transparent",
              color: activeTab === tab ? "white" : "var(--ink)",
              fontSize: 13,
              fontWeight: 500,
              textTransform: "capitalize",
              cursor: "pointer",
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, fontSize: 18 }}>Quick Actions</h3>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              style={{
                padding: "10px 20px",
                background: "var(--blueprint)",
                color: "white",
                border: "none",
                borderRadius: 4,
                fontSize: 14,
                fontWeight: 600,
                cursor: "pointer",
              }}
              onClick={() => setActiveTab("users")}
            >
              Manage Users
            </button>
            <button
              style={{
                padding: "10px 20px",
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--border)",
                borderRadius: 4,
                fontSize: 14,
                cursor: "pointer",
              }}
              onClick={() => setActiveTab("projects")}
            >
              View Projects
            </button>
            <button
              style={{
                padding: "10px 20px",
                background: "transparent",
                color: "var(--ink)",
                border: "1px solid var(--border)",
                borderRadius: 4,
                fontSize: 14,
                cursor: "pointer",
              }}
              onClick={() => setActiveTab("models")}
            >
              AI Model Status
            </button>
          </div>

          {aiCatalog && (
            <div style={{ marginTop: 24 }}>
              <h4 style={{ fontSize: 14, color: "var(--ink-soft)", marginBottom: 16 }}>
                AI Tools Summary
              </h4>
              {aiCatalog.categories.map((cat) => (
                <div
                  key={cat.name}
                  style={{
                    marginBottom: 16,
                    padding: "16px",
                    background: "var(--paper)",
                    borderRadius: 6,
                    border: "1px solid var(--border)",
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>
                    {cat.name}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {cat.tools.map((tool) => (
                      <span
                        key={tool.id}
                        style={{
                          padding: "4px 10px",
                          background: "var(--grid-line)",
                          borderRadius: 12,
                          fontSize: 12,
                          color: "var(--ink)",
                        }}
                      >
                        {tool.icon} {tool.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "users" && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, fontSize: 18 }}>Registered Users</h3>
          {users.length === 0 ? (
            <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>
              No users registered yet.
            </p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Email</th>
                  <th style={thStyle}>Role</th>
                  <th style={thStyle}>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={i}>
                    <td style={tdStyle}>{u.full_name || "—"}</td>
                    <td style={tdStyle}>{u.email}</td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          background:
                            u.role === "admin"
                              ? "var(--redline)"
                              : "var(--blueprint)",
                          color: "white",
                          padding: "2px 8px",
                          borderRadius: 3,
                          fontSize: 11,
                          fontWeight: 600,
                        }}
                      >
                        {u.role || "member"}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          color: u.is_active ? "#2E7D32" : "var(--ink-soft)",
                          fontSize: 12,
                        }}
                      >
                        {u.is_active !== false ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "projects" && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, fontSize: 18 }}>All Projects</h3>
          {projects.length === 0 ? (
            <p style={{ color: "var(--ink-soft)", fontSize: 14 }}>
              No projects created yet.
            </p>
          ) : (
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>ID</th>
                  <th style={thStyle}>Name</th>
                  <th style={thStyle}>Location</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Created</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p, i) => (
                  <tr key={i}>
                    <td
                      style={{
                        ...tdStyle,
                        fontSize: 11,
                        fontFamily: "monospace",
                      }}
                    >
                      {p.id?.substring(0, 8)}...
                    </td>
                    <td style={tdStyle}>{p.name}</td>
                    <td style={tdStyle}>{p.location || "—"}</td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          background: "var(--grid-line)",
                          padding: "2px 8px",
                          borderRadius: 3,
                          fontSize: 11,
                        }}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {activeTab === "models" && (
        <div>
          {/* ================================================================ */}
          {/* AI IMAGE GENERATION (Midjourney + DALL·E) */}
          {/* ================================================================ */}
          <div style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0, fontSize: 18 }}>
              🖼️ AI Image Generation
            </h3>
            <p style={{ color: "var(--ink-soft)", fontSize: 13, marginBottom: 16 }}>
              Generate architectural concepts, mood boards, façade ideas, interior styles, and presentation visuals from text prompts.
            </p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Tool</th>
                  <th style={thStyle}>Type</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Endpoint</th>
                  <th style={thStyle}>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🎨 Midjourney-Style Concept Generator
                  </td>
                  <td style={tdStyle}>DALL·E 3</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/concept-image
                  </td>
                  <td style={tdStyle}>
                    Great for generating architectural concepts, mood boards, façade ideas, interior styles, and presentation visuals from text
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🖼️ DALL·E 3 by OpenAI
                  </td>
                  <td style={tdStyle}>OpenAI</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        color: aiModels.dalle3?.configured ? "#2E7D32" : "var(--redline)",
                        fontWeight: 600,
                      }}
                    >
                      {aiModels.dalle3?.configured ? "● Configured" : "○ Not Configured"}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/concept-image
                  </td>
                  <td style={tdStyle}>
                    Turns ideas into concept sketches, massing studies, and visual inspiration
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🎨 Mood Board Creator
                  </td>
                  <td style={tdStyle}>DALL·E 3 + Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/mood-board
                  </td>
                  <td style={tdStyle}>
                    Generates comprehensive mood boards with materials, colors, facade concepts, and precedent buildings
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ================================================================ */}
          {/* AI-ASSISTED ARCHITECTURAL DESIGN (Forma + TestFit) */}
          {/* ================================================================ */}
          <div style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0, fontSize: 18 }}>
              🏗️ AI-Assisted Architectural Design
            </h3>
            <p style={{ color: "var(--ink-soft)", fontSize: 13, marginBottom: 16 }}>
              Early-stage site planning, environmental analysis, sun studies, wind analysis, generating design options, and automatic building layouts.
            </p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Tool</th>
                  <th style={thStyle}>Type</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Endpoint</th>
                  <th style={thStyle}>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🗺️ Autodesk Forma-Style Site Analysis
                  </td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/site-analysis
                  </td>
                  <td style={tdStyle}>
                    Early-stage site planning, environmental analysis, sun studies, wind analysis, and generating design options
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    📐 TestFit-Style Floor Plan Generator
                  </td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/floor-plan
                  </td>
                  <td style={tdStyle}>
                    Automatically generates building layouts, parking arrangements, and feasibility studies for residential and mixed-use projects
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🏗️ Massing Study Generator
                  </td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/massing-study
                  </td>
                  <td style={tdStyle}>
                    Generates multiple massing options with form analysis, orientation, and GFA estimates
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ================================================================ */}
          {/* AI RENDERING FROM DRAWINGS (Veras + LookX + ArchiVinci) */}
          {/* ================================================================ */}
          <div style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0, fontSize: 18 }}>
              🎬 AI Rendering from Drawings
            </h3>
            <p style={{ color: "var(--ink-soft)", fontSize: 13, marginBottom: 16 }}>
              Converts sketches, CAD drawings, and massing models into high-quality architectural visualizations.
            </p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Tool</th>
                  <th style={thStyle}>Type</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Endpoint</th>
                  <th style={thStyle}>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    ✏️ Veras by EvolveLAB-Style Render
                  </td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/render-prompt
                  </td>
                  <td style={tdStyle}>
                    Converts Revit, SketchUp, Rhino, and BIM models into realistic renders using AI — very popular among architects
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🎬 LookX AI-Style Render Generator
                  </td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/render-prompt
                  </td>
                  <td style={tdStyle}>
                    Turns sketches, CAD drawings, and massing models into high-quality architectural visualizations
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    ✏️ ArchiVinci-Style Sketch-to-Render
                  </td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/sketch-to-render
                  </td>
                  <td style={tdStyle}>
                    Generates realistic architectural renders directly from hand sketches or simple models
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ================================================================ */}
          {/* AI INSIDE CAD/BIM (Revit + Archicad AI Copilots) */}
          {/* ================================================================ */}
          <div style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0, fontSize: 18 }}>
              🔧 AI Inside CAD/BIM Software
            </h3>
            <p style={{ color: "var(--ink-soft)", fontSize: 13, marginBottom: 16 }}>
              AI features for documentation, automation, clash detection, and design assistance integrated with CAD/BIM workflows.
            </p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Tool</th>
                  <th style={thStyle}>Type</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Endpoint</th>
                  <th style={thStyle}>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🔩 Autodesk Revit AI Copilot
                  </td>
                  <td style={tdStyle}>Claude + GPT-4o</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/structural<br />
                    POST /api/v1/tools/analyze-plan
                  </td>
                  <td style={tdStyle}>
                    AI features for structural estimation, documentation automation, plan analysis, and design assistance
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>
                    🏛️ Graphisoft Archicad AI Copilot
                  </td>
                  <td style={tdStyle}>Claude + GPT-4o</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/chat<br />
                    POST /api/v1/tools/analyze-plan
                  </td>
                  <td style={tdStyle}>
                    AI assistance for Archicad workflows — documentation, clash detection, design optimization, and automation
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ================================================================ */}
          {/* ANALYSIS & REPORTS */}
          {/* ================================================================ */}
          <div style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0, fontSize: 18 }}>
              📊 Analysis & Reports
            </h3>
            <p style={{ color: "var(--ink-soft)", fontSize: 13, marginBottom: 16 }}>
              Comprehensive architectural analysis tools for cost, sustainability, zoning, and structural evaluation.
            </p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Tool</th>
                  <th style={thStyle}>Type</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Endpoint</th>
                  <th style={thStyle}>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>💰 Cost Estimation</td>
                  <td style={tdStyle}>GPT-4o</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/cost-estimate
                  </td>
                  <td style={tdStyle}>
                    Preliminary construction cost estimates with detailed breakdowns
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>🌱 Sustainability Report</td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/sustainability
                  </td>
                  <td style={tdStyle}>
                    Energy performance, embodied carbon, LEED/BREEAM pathway analysis
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>📋 Zoning Analysis</td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/zoning
                  </td>
                  <td style={tdStyle}>
                    Zoning code analysis — FAR, setbacks, parking, height limits
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>🔩 Structural Estimation</td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/structural
                  </td>
                  <td style={tdStyle}>
                    Preliminary structural system recommendations and quantity estimates
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>🔍 Plan Analysis</td>
                  <td style={tdStyle}>Claude</td>
                  <td style={tdStyle}>
                    <span style={{ color: "#2E7D32", fontWeight: 600 }}>
                      ● Active
                    </span>
                  </td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: 11 }}>
                    POST /api/v1/tools/analyze-plan
                  </td>
                  <td style={tdStyle}>
                    Review architectural plans for spatial, circulation, and code compliance issues
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* ================================================================ */}
          {/* CORE AI MODELS */}
          {/* ================================================================ */}
          <div style={{ ...cardStyle, marginBottom: 24 }}>
            <h3 style={{ marginTop: 0, fontSize: 18 }}>
              🧠 Core AI Models Powering All Tools
            </h3>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={thStyle}>Model</th>
                  <th style={thStyle}>Provider</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>Claude Sonnet 4</td>
                  <td style={tdStyle}>Anthropic API</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        color: aiModels.claude?.configured ? "#2E7D32" : "var(--redline)",
                        fontWeight: 600,
                      }}
                    >
                      {aiModels.claude?.configured ? "● Configured" : "○ Not Configured"}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    Primary — design reasoning, code compliance, spatial planning, site analysis
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>GPT-4o</td>
                  <td style={tdStyle}>OpenAI API</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        color: aiModels.gpt4o?.configured ? "#2E7D32" : "var(--redline)",
                        fontWeight: 600,
                      }}
                    >
                      {aiModels.gpt4o?.configured ? "● Configured" : "○ Not Configured"}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    Cost estimation, general reasoning, fallback
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>DALL·E 3</td>
                  <td style={tdStyle}>OpenAI API</td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        color: aiModels.dalle3?.configured ? "#2E7D32" : "var(--redline)",
                        fontWeight: 600,
                      }}
                    >
                      {aiModels.dalle3?.configured ? "● Configured" : "○ Not Configured"}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    Image generation — concepts, mood boards, visualizations
                  </td>
                </tr>
                <tr>
                  <td style={{ ...tdStyle, fontWeight: 600 }}>Ollama (Local)</td>
                  <td style={tdStyle}>Local Server</td>
                  <td style={tdStyle}>
                    <span style={{ color: "var(--ink-soft)", fontWeight: 600 }}>
                      ○ Optional
                    </span>
                  </td>
                  <td style={tdStyle}>
                    Open-source models for offline/private use
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "settings" && (
        <div style={cardStyle}>
          <h3 style={{ marginTop: 0, fontSize: 18 }}>System Settings</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <div style={labelStyle}>API Version</div>
              <p style={{ fontSize: 14, margin: 0, fontFamily: "monospace" }}>
                v1.0.0
              </p>
            </div>
            <div>
              <div style={labelStyle}>Environment</div>
              <p style={{ fontSize: 14, margin: 0 }}>Development</p>
            </div>
            <div>
              <div style={labelStyle}>AI Tools Available ({aiCatalog ? aiCatalog.categories.reduce((acc, c) => acc + c.tools.length, 0) : 0} total)</div>
              <ul style={{ fontSize: 14, margin: "8px 0 0", paddingLeft: 20 }}>
                <li>🖼️ Midjourney-Style Concept Generator</li>
                <li>🖼️ DALL·E 3 Image Generation</li>
                <li>🎨 Mood Board Creator</li>
                <li>🗺️ Autodesk Forma-Style Site Analysis</li>
                <li>📐 TestFit-Style Floor Plan Generator</li>
                <li>🏗️ Massing Study Generator</li>
                <li>✏️ Veras by EvolveLAB-Style Render Prompts</li>
                <li>🎬 LookX AI-Style Render Generator</li>
                <li>✏️ ArchiVinci-Style Sketch-to-Render</li>
                <li>🔩 Autodesk Revit AI Copilot</li>
                <li>🏛️ Graphisoft Archicad AI Copilot</li>
                <li>💰 Cost Estimation</li>
                <li>🌱 Sustainability Reports</li>
                <li>📋 Zoning Analysis</li>
                <li>🔩 Structural Estimation</li>
                <li>🔍 Plan Analysis</li>
                <li>💬 Architectural AI Chat</li>
                <li>📄 Code Compliance (RAG)</li>
              </ul>
            </div>
            <div>
              <div style={labelStyle}>Core Models</div>
              <p style={{ fontSize: 14, margin: 0 }}>
                Claude Sonnet 4 · GPT-4o · DALL·E 3 · Ollama (optional)
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}