import { useState } from "react";
import { api } from "../api/client";

export default function Register({ onLogin, onSwitchToLogin }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
    full_name: "",
    account_type: "individual",
    organization_name: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.signup({
        email: form.email,
        password: form.password,
        full_name: form.full_name || null,
        account_type: form.account_type,
        organization_name: form.organization_name || null,
      });
      localStorage.setItem("token", data.access_token);
      onLogin(data.access_token);
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        <div style={headerStyle}>
          <div className="mono-label" style={{ marginBottom: 8 }}>
            Architect AI
          </div>
          <h2 style={{ fontSize: 28, marginBottom: 8 }}>Create your workspace</h2>
          <p style={{ color: "var(--ink-soft)", margin: 0, fontSize: 14 }}>
            Start designing with AI at your side
          </p>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyle}>
          <label style={labelStyle}>
            <span className="mono-label">Full Name</span>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => handleChange("full_name", e.target.value)}
              placeholder="Jane Architect"
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            <span className="mono-label">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              required
              placeholder="jane@studio.com"
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            <span className="mono-label">Password</span>
            <input
              type="password"
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
              required
              minLength={6}
              placeholder="Min 6 characters"
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            <span className="mono-label">Account Type</span>
            <select
              value={form.account_type}
              onChange={(e) => handleChange("account_type", e.target.value)}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              <option value="individual">Individual Practitioner</option>
              <option value="company">Company / Firm</option>
            </select>
          </label>

          {form.account_type === "company" && (
            <label style={labelStyle}>
              <span className="mono-label">Organization Name</span>
              <input
                type="text"
                value={form.organization_name}
                onChange={(e) => handleChange("organization_name", e.target.value)}
                placeholder="Your firm name"
                style={inputStyle}
              />
            </label>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              ...buttonPrimaryStyle,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <div style={footerStyle}>
          <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: 0 }}>
            Already have an account?{" "}
            <button onClick={onSwitchToLogin} style={linkButtonStyle}>
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

const containerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "100vh",
  padding: 24,
};

const cardStyle = {
  background: "var(--paper-raised)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  padding: "40px 36px",
  width: "100%",
  maxWidth: 440,
  boxShadow: "0 4px 24px rgba(28, 36, 48, 0.08)",
};

const headerStyle = { marginBottom: 32 };

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 18,
};

const labelStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 6,
};

const inputStyle = {
  fontFamily: "var(--font-body)",
  fontSize: 14,
  padding: "10px 14px",
  border: "1px solid var(--border)",
  borderRadius: 4,
  background: "white",
  color: "var(--ink)",
  outline: "none",
  transition: "border-color 0.15s",
};

const buttonPrimaryStyle = {
  background: "var(--blueprint)",
  color: "white",
  border: "none",
  padding: "12px 20px",
  borderRadius: 4,
  fontSize: 15,
  fontWeight: 600,
  marginTop: 4,
};

const linkButtonStyle = {
  background: "none",
  border: "none",
  color: "var(--blueprint)",
  fontWeight: 600,
  fontSize: 13,
  textDecoration: "underline",
  padding: 0,
};

const errorStyle = {
  background: "rgba(193, 68, 14, 0.08)",
  border: "1px solid var(--redline)",
  borderRadius: 4,
  padding: "10px 14px",
  fontSize: 13,
  color: "var(--redline)",
  marginBottom: 20,
};

const footerStyle = {
  marginTop: 28,
  textAlign: "center",
};