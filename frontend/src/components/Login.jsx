import { useState } from "react";
import { api } from "../api/client";

export default function Login({ onLogin, onSwitchToRegister, setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login({ email, password });
      localStorage.setItem("token", data.access_token);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
        if (setUser) setUser(data.user);
      }
      onLogin(data.access_token, data.user);
    } catch (err) {
      setError(err.message || "Invalid credentials");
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
          <h2 style={{ fontSize: 28, marginBottom: 8 }}>Welcome back</h2>
          <p style={{ color: "var(--ink-soft)", margin: 0, fontSize: 14 }}>
            Sign in to your studio workspace
          </p>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit} style={formStyle}>
          <label style={labelStyle}>
            <span className="mono-label">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="architect@studio.com"
              style={inputStyle}
            />
          </label>

          <label style={labelStyle}>
            <span className="mono-label">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              style={inputStyle}
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            style={{
              ...buttonPrimaryStyle,
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div style={footerStyle}>
          <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: 0 }}>
            New to Architect AI?{" "}
            <button
              onClick={onSwitchToRegister}
              style={linkButtonStyle}
            >
              Create an account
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
  maxWidth: 420,
  boxShadow: "0 4px 24px rgba(28, 36, 48, 0.08)",
};

const headerStyle = {
  marginBottom: 32,
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: 20,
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