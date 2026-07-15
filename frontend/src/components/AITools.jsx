import { useState } from "react";
import { api } from "../api/client";

const toolCategories = [
  {
    name: "🖼️ AI Image Generation",
    tools: [
      {
        id: "concept-image",
        name: "Concept Image Generator",
        icon: "🖼️",
        desc: "Midjourney/DALL·E style — generate architectural concepts, façades, interiors from text",
        fields: [
          { key: "prompt", label: "Image Description", type: "textarea", placeholder: "Modern minimalist glass pavilion nestled in a pine forest, cantilevered over a rocky stream, warm wood accents..." },
          { key: "style", label: "Style", type: "select", options: ["architectural", "photorealistic", "sketch", "watercolor", "mood-board"], default: "architectural" },
          { key: "size", label: "Size", type: "select", options: ["1024x1024", "1792x1024", "1024x1792"], default: "1024x1024" },
          { key: "quality", label: "Quality", type: "select", options: ["standard", "hd"], default: "standard" },
        ],
        endpoint: "/tools/concept-image",
      },
      {
        id: "mood-board",
        name: "Mood Board Creator",
        icon: "🎨",
        desc: "Generate comprehensive design mood boards with materials, colors, and façade concepts",
        fields: [
          { key: "project_type", label: "Project Type", type: "text", placeholder: "Boutique hotel, residential villa, office HQ..." },
          { key: "design_style", label: "Design Style", type: "text", placeholder: "Modern, brutalist, vernacular, parametric...", default: "modern" },
          { key: "materials", label: "Materials", type: "text", placeholder: "Exposed concrete, cedar, corten steel, glass curtain wall" },
          { key: "color_palette", label: "Color Palette", type: "text", placeholder: "Warm earth tones with deep blue accents" },
          { key: "climate", label: "Climate", type: "text", placeholder: "Tropical, temperate, arid, cold...", default: "temperate" },
        ],
        endpoint: "/tools/mood-board",
      },
    ],
  },
  {
    name: "📐 AI-Assisted Design",
    tools: [
      {
        id: "floor-plan",
        name: "Floor Plan Generator",
        icon: "📐",
        desc: "TestFit-style — auto-generate building layouts, room arrangements, feasibility studies",
        fields: [
          { key: "building_type", label: "Building Type", type: "text", placeholder: "Residential apartment, office tower, mixed-use, school..." },
          { key: "total_area_sqm", label: "Total Area (sqm)", type: "number", placeholder: "2500" },
          { key: "num_floors", label: "Number of Floors", type: "number", placeholder: "5", default: "1" },
          { key: "site_dimensions", label: "Site Dimensions", type: "text", placeholder: "30m x 40m rectangular lot" },
          { key: "constraints", label: "Constraints", type: "textarea", placeholder: "Must include 2 stair cores, south-facing balconies, underground parking for 50 cars..." },
          { key: "style", label: "Layout Style", type: "select", options: ["efficient", "open-plan", "traditional", "courtyard"], default: "efficient" },
        ],
        endpoint: "/tools/floor-plan",
      },
      {
        id: "site-analysis",
        name: "Site Analysis",
        icon: "🗺️",
        desc: "Autodesk Forma-style — sun studies, wind, views, topography, environmental analysis",
        fields: [
          { key: "site_description", label: "Site Description", type: "textarea", placeholder: "2-acre sloping site in suburban context, north-facing slope, mature oak trees on eastern boundary, adjacent to public park on south..." },
          { key: "latitude", label: "Latitude", type: "number", placeholder: "40.7128" },
          { key: "longitude", label: "Longitude", type: "number", placeholder: "-74.0060" },
          { key: "climate_zone", label: "Climate Zone", type: "text", placeholder: "ASHRAE 4A, Mediterranean, etc." },
          { key: "analysis_types", label: "Analysis Types (comma-separated)", type: "text", placeholder: "sun, wind, views, topography, noise, environmental" },
        ],
        endpoint: "/tools/site-analysis",
      },
      {
        id: "massing-study",
        name: "Massing Study",
        icon: "🏗️",
        desc: "Generate multiple massing options with form, orientation, and GFA analysis",
        fields: [
          { key: "site_description", label: "Site Description", type: "textarea", placeholder: "Corner lot, 25m x 35m, flat terrain, urban context with 6-story neighboring buildings..." },
          { key: "constraints", label: "Constraints", type: "textarea", placeholder: "Max height 45m, 5m front setback, 3m side setbacks, FAR 4.0..." },
          { key: "num_options", label: "Number of Options", type: "select", options: ["1", "2", "3", "4", "5"], default: "3" },
        ],
        endpoint: "/tools/massing-study",
      },
    ],
  },
  {
    name: "🎬 AI Rendering",
    tools: [
      {
        id: "render-prompt",
        name: "Render Prompt Generator",
        icon: "🎬",
        desc: "Veras/LookX-style — generate detailed rendering prompts for Midjourney, DALL·E, or Veras",
        fields: [
          { key: "description", label: "What to Render", type: "textarea", placeholder: "Entrance lobby of a cultural center, double-height space with curved concrete stair, dramatic skylight, terrazzo flooring..." },
          { key: "style", label: "Render Style", type: "select", options: ["photorealistic", "atmospheric", "minimalist", "dramatic", "warm"], default: "photorealistic" },
          { key: "time_of_day", label: "Time of Day", type: "select", options: ["golden hour", "midday", "blue hour", "overcast", "night"], default: "golden hour" },
          { key: "camera_angle", label: "Camera Angle", type: "text", placeholder: "Eye-level, 24mm wide angle, 2-point perspective" },
          { key: "output_engine", label: "Output Engine", type: "select", options: ["midjourney", "dalle", "veras", "lookx"], default: "midjourney" },
        ],
        endpoint: "/tools/render-prompt",
      },
      {
        id: "sketch-to-render",
        name: "Sketch-to-Render",
        icon: "✏️",
        desc: "ArchiVinci-style — convert sketches/concepts into detailed render guidance",
        fields: [
          { key: "sketch_description", label: "Sketch Description", type: "textarea", placeholder: "Rough hand sketch of a pavilion: floating roof plane supported by slender columns, glass enclosure set back 2m from roof edge, reflection pool in foreground..." },
          { key: "target_style", label: "Target Style", type: "select", options: ["photorealistic", "atmospheric", "sketchy", "diagrammatic"], default: "photorealistic" },
          { key: "building_type", label: "Building Type", type: "text", placeholder: "Visitor center, residential, cultural..." },
        ],
        endpoint: "/tools/sketch-to-render",
      },
    ],
  },
  {
    name: "📊 Analysis & Reports",
    tools: [
      {
        id: "cost-estimate",
        name: "Cost Estimation",
        icon: "💰",
        desc: "Preliminary construction cost estimates with detailed breakdowns by CSI division",
        fields: [
          { key: "project_description", label: "Project Description", type: "textarea", placeholder: "6-story mixed-use building: ground floor retail (400 sqm), 5 floors residential (20 units), basement parking..." },
          { key: "location", label: "Location", type: "text", placeholder: "Austin, TX, USA" },
          { key: "building_type", label: "Building Type", type: "text", placeholder: "Mixed-use, residential over retail" },
          { key: "area_sqm", label: "Total Area (sqm)", type: "number", placeholder: "3200" },
        ],
        endpoint: "/tools/cost-estimate",
      },
      {
        id: "sustainability",
        name: "Sustainability Report",
        icon: "🌱",
        desc: "Energy performance, embodied carbon, LEED/BREEAM pathway, passive strategies",
        fields: [
          { key: "project_description", label: "Project Description", type: "textarea", placeholder: "Office building with open-plan floors, central atrium, green roof, targeting net-zero..." },
          { key: "location", label: "Location", type: "text", placeholder: "Portland, OR, USA" },
          { key: "building_type", label: "Building Type", type: "text", placeholder: "Commercial office" },
          { key: "area_sqm", label: "Area (sqm)", type: "number", placeholder: "5000" },
          { key: "certification_target", label: "Target Certification", type: "select", options: ["LEED Gold", "LEED Platinum", "BREEAM Excellent", "Passive House", "Net Zero"], default: "LEED Gold" },
        ],
        endpoint: "/tools/sustainability",
      },
      {
        id: "zoning",
        name: "Zoning Analysis",
        icon: "📋",
        desc: "Zoning code analysis — FAR, setbacks, parking, height limits, permitted uses",
        fields: [
          { key: "project_description", label: "Project Description", type: "textarea", placeholder: "Proposed 8-story residential building with ground floor retail..." },
          { key: "jurisdiction", label: "Jurisdiction", type: "text", placeholder: "City of Los Angeles, CA" },
          { key: "zoning_district", label: "Zoning District", type: "text", placeholder: "C2-2 (Commercial)" },
          { key: "site_area_sqm", label: "Site Area (sqm)", type: "number", placeholder: "1500" },
        ],
        endpoint: "/tools/zoning",
      },
      {
        id: "structural",
        name: "Structural Estimation",
        icon: "🔩",
        desc: "Preliminary structural system recommendations and material quantities",
        fields: [
          { key: "project_description", label: "Project Description", type: "textarea", placeholder: "15-story office tower with steel frame, central core..." },
          { key: "building_type", label: "Building Type", type: "text", placeholder: "High-rise office" },
          { key: "num_floors", label: "Number of Floors", type: "number", placeholder: "15", default: "1" },
          { key: "area_sqm", label: "Total Area (sqm)", type: "number", placeholder: "12000" },
          { key: "seismic_zone", label: "Seismic Zone", type: "select", options: ["low", "moderate", "high", "very high"], default: "moderate" },
          { key: "wind_zone", label: "Wind Zone", type: "select", options: ["low", "moderate", "high", "extreme"], default: "moderate" },
        ],
        endpoint: "/tools/structural",
      },
      {
        id: "analyze-plan",
        name: "Plan Analysis",
        icon: "🔍",
        desc: "Review architectural plans for spatial, circulation, lighting, and code issues",
        fields: [
          { key: "plan_description", label: "Plan Description", type: "textarea", placeholder: "Describe the floor plan in detail: room layout, dimensions, circulation paths, window placement, structural grid..." },
        ],
        endpoint: "/tools/analyze-plan",
      },
    ],
  },
];

export default function AITools() {
  const [activeTool, setActiveTool] = useState(null);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFieldChange = (key, value) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (tool) => {
    setLoading(true);
    setResult(null);

    // Build the request payload
    const payload = {};
    tool.fields.forEach((f) => {
      const val = formData[f.key] || f.default || "";
      if (f.key === "num_options" || f.key === "num_floors" || f.key === "total_area_sqm" || f.key === "area_sqm" || f.key === "site_area_sqm") {
        payload[f.key] = Number(val) || 0;
      } else if (f.key === "latitude" || f.key === "longitude") {
        payload[f.key] = parseFloat(val) || 0;
      } else if (f.key === "analysis_types") {
        payload[f.key] = val ? val.split(",").map((s) => s.trim()) : null;
      } else {
        payload[f.key] = val;
      }
    });

    try {
      const res = await api._fetch(tool.endpoint, { method: "POST", body: JSON.stringify(payload) });
      const data = await res.json();
      setResult({ toolId: tool.id, data });
    } catch (err) {
      setResult({ toolId: tool.id, data: { error: err.message } });
    } finally {
      setLoading(false);
    }
  };

  const renderResult = () => {
    if (!result) return null;
    const { toolId, data } = result;

    // Image generation result
    if (toolId === "concept-image" || toolId === "mood-board") {
      return (
        <div style={resultBoxStyle}>
          <div className="mono-label" style={{ marginBottom: 12 }}>RESULT</div>
          {data.image_url && (
            <img
              src={data.image_url}
              alt="Generated concept"
              style={{ width: "100%", borderRadius: 8, marginBottom: 16 }}
            />
          )}
          {data.image_urls && data.image_urls.map((url, i) => (
            <img key={i} src={url} alt={`Generated ${i}`} style={{ width: "100%", borderRadius: 8, marginBottom: 16 }} />
          ))}
          {data.revised_prompt && (
            <div style={{ marginBottom: 12 }}>
              <div className="mono-label">Revised Prompt</div>
              <p style={{ fontSize: 13, color: "var(--ink-soft)" }}>{data.revised_prompt}</p>
            </div>
          )}
          {data.mood_board_analysis && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.7 }}>
              {data.mood_board_analysis}
            </div>
          )}
          {data.image_generation_prompt && (
            <div style={{ marginTop: 16 }}>
              <div className="mono-label">Image Prompt</div>
              <code style={{ display: "block", fontSize: 12, padding: 12, background: "var(--paper)", borderRadius: 6, marginTop: 8 }}>{data.image_generation_prompt}</code>
            </div>
          )}
          {data.error && <div style={{ color: "var(--error)", fontSize: 14 }}>{data.error}</div>}
        </div>
      );
    }

    // Text-based results
    if (data) {
      return (
        <div style={resultBoxStyle}>
          <div className="mono-label" style={{ marginBottom: 12 }}>RESULT</div>
          {data.error && <div style={{ color: "var(--error)", fontSize: 14, marginBottom: 12 }}>{data.error}</div>}
          {data.study && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.study}</div>
          )}
          {data.site_analysis && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.site_analysis}</div>
          )}
          {data.floor_plan && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.floor_plan}</div>
          )}
          {data.render_prompt && (
            <code style={{ display: "block", fontSize: 13, padding: 16, background: "var(--paper)", borderRadius: 8, whiteSpace: "pre-wrap", lineHeight: 1.7 }}>{data.render_prompt}</code>
          )}
          {data.analysis && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.analysis}</div>
          )}
          {data.estimate && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.estimate}</div>
          )}
          {data.sustainability_report && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.sustainability_report}</div>
          )}
          {data.zoning_analysis && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.zoning_analysis}</div>
          )}
          {data.structural_estimation && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>{data.structural_estimation}</div>
          )}
          {data.mood_board_analysis && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.7 }}>{data.mood_board_analysis}</div>
          )}
          {data.image_generation_prompt && (
            <div style={{ marginTop: 16 }}>
              <div className="mono-label">Image Prompt</div>
              <code style={{ display: "block", fontSize: 12, padding: 12, background: "var(--paper)", borderRadius: 6, marginTop: 8 }}>{data.image_generation_prompt}</code>
            </div>
          )}
          {data.revised_prompt && (
            <div style={{ marginTop: 16 }}>
              <div className="mono-label">Revised Prompt</div>
              <p style={{ fontSize: 13, color: "var(--ink-soft)" }}>{data.revised_prompt}</p>
            </div>
          )}
          {!data.error && !data.study && !data.site_analysis && !data.floor_plan && !data.render_prompt &&
           !data.analysis && !data.estimate && !data.sustainability_report && !data.zoning_analysis &&
           !data.structural_estimation && !data.mood_board_analysis && !data.image_generation_prompt &&
           !data.image_url && !data.revised_prompt && (
            <div style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8 }}>
              {JSON.stringify(data, null, 2)}
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div style={{ display: "flex", height: "100%", gap: 0 }}>
      {/* Left: Tool Catalog */}
      <div style={{ width: 380, borderRight: "1px solid var(--border)", overflowY: "auto", padding: "32px 24px" }}>
        <h2 style={{ marginBottom: 8 }}>AI Toolbox</h2>
        <p className="mono-label" style={{ marginBottom: 28 }}>
          Architectural AI tools — Midjourney, Veras, TestFit, Forma, and more
        </p>

        {toolCategories.map((category) => (
          <div key={category.name} style={{ marginBottom: 28 }}>
            <div className="mono-label" style={{ marginBottom: 10, color: "var(--ink)" }}>
              {category.name}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {category.tools.map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => {
                    setActiveTool(tool);
                    setFormData({});
                    setResult(null);
                  }}
                  style={{
                    textAlign: "left",
                    padding: "12px 14px",
                    background: activeTool?.id === tool.id ? "var(--ink)" : "var(--paper)",
                    color: activeTool?.id === tool.id ? "var(--paper-white)" : "var(--ink)",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>
                    {tool.icon} {tool.name}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.7, lineHeight: 1.4 }}>{tool.desc}</div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Right: Active Tool Form + Result */}
      <div style={{ flex: 1, overflowY: "auto", padding: "32px 36px" }}>
        {!activeTool && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "80%", opacity: 0.4 }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🏗️</div>
            <h3>Select an AI tool to begin</h3>
            <p className="mono-label">Choose from 12+ architectural AI tools on the left</p>
          </div>
        )}

        {activeTool && (
          <>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ marginBottom: 4 }}>
                {activeTool.icon} {activeTool.name}
              </h2>
              <p className="mono-label">{activeTool.desc}</p>
            </div>

            <div style={{ ...formBoxStyle, marginBottom: 24 }}>
              {activeTool.fields.map((field) => (
                <div key={field.key} style={{ marginBottom: 16 }}>
                  <label className="mono-label" style={{ display: "block", marginBottom: 6 }}>
                    {field.label}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      rows={4}
                      style={inputStyle}
                    />
                  ) : field.type === "select" ? (
                    <select
                      value={formData[field.key] || field.default || field.options[0]}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      style={inputStyle}
                    >
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleFieldChange(field.key, e.target.value)}
                      style={inputStyle}
                    />
                  )}
                </div>
              ))}

              <button
                onClick={() => handleSubmit(activeTool)}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px 24px",
                  background: loading ? "var(--ink-soft)" : "var(--ink)",
                  color: "var(--paper-white)",
                  border: "none",
                  borderRadius: 6,
                  fontSize: 15,
                  fontWeight: 600,
                  cursor: loading ? "not-allowed" : "pointer",
                  letterSpacing: "0.02em",
                }}
              >
                {loading ? "Generating..." : `Run ${activeTool.name}`}
              </button>
            </div>

            {renderResult()}
          </>
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "10px 14px",
  border: "1px solid var(--border)",
  borderRadius: 4,
  fontSize: 14,
  fontFamily: "inherit",
  background: "var(--paper-white)",
  color: "var(--ink)",
  resize: "vertical",
};

const formBoxStyle = {
  padding: 24,
  background: "var(--paper-raised)",
  border: "1px solid var(--border)",
  borderRadius: 8,
};

const resultBoxStyle = {
  padding: 24,
  background: "var(--paper-raised)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  whiteSpace: "pre-wrap",
  fontSize: 14,
  lineHeight: 1.8,
};