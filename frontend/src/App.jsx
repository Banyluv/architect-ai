import { useEffect, useState, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import ProjectDashboard from "./components/ProjectDashboard";
import ChatPanel from "./components/ChatPanel";
import CompliancePanel from "./components/CompliancePanel";
import AITools from "./components/AITools";
import AdminDashboard from "./components/AdminDashboard";
import Login from "./components/Login";
import Register from "./components/Register";
import { api } from "./api/client";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("user");
    return stored ? JSON.parse(stored) : null;
  });
  const [authPage, setAuthPage] = useState("login");
  const [view, setView] = useState("dashboard");
  const [projects, setProjects] = useState([]);
  const [activeProject, setActiveProject] = useState(null);

  const handleLogin = (newToken, loginUser) => {
    setToken(newToken);
    if (loginUser) setUser(loginUser);
    setAuthPage("login");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setProjects([]);
    setActiveProject(null);
    setView("dashboard");
  };

  const refreshProjects = useCallback(async () => {
    try {
      const data = await api.listProjects();
      setProjects(data);
    } catch (err) {
      console.error("Failed to load projects:", err.message);
    }
  }, []);

  useEffect(() => {
    if (token) {
      refreshProjects();
    }
  }, [token, refreshProjects]);

  // Auth screens
  if (!token) {
    if (authPage === "register") {
      return <Register onLogin={handleLogin} onSwitchToLogin={() => setAuthPage("login")} />;
    }
    return <Login onLogin={handleLogin} onSwitchToRegister={() => setAuthPage("register")} setUser={setUser} />;
  }

  // Admin dashboard
  if (user?.role === "admin") {
    return (
      <div style={{ display: "flex", height: "100vh" }}>
        <Sidebar
          view={view}
          setView={setView}
          projects={projects}
          activeProject={activeProject}
          setActiveProject={setActiveProject}
          onLogout={handleLogout}
          isAdmin={true}
        />
        <main style={{ flex: 1, overflowY: "auto" }}>
          {view === "admin" && <AdminDashboard />}
          {view === "dashboard" && (
            <ProjectDashboard projects={projects} refreshProjects={refreshProjects} />
          )}
          {view === "chat" && <ChatPanel activeProject={activeProject} />}
          {view === "compliance" && <CompliancePanel activeProject={activeProject} />}
          {view === "aitools" && <AITools />}
        </main>
      </div>
    );
  }

  // Main application
  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <Sidebar
        view={view}
        setView={setView}
        projects={projects}
        activeProject={activeProject}
        setActiveProject={setActiveProject}
        onLogout={handleLogout}
      />
      <main style={{ flex: 1, overflowY: "auto" }}>
        {view === "dashboard" && (
          <ProjectDashboard projects={projects} refreshProjects={refreshProjects} />
        )}
        {view === "chat" && <ChatPanel activeProject={activeProject} />}
        {view === "compliance" && <CompliancePanel activeProject={activeProject} />}
        {view === "aitools" && <AITools />}
      </main>
    </div>
  );
}
