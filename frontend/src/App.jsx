import { useState, createContext, useContext, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Candidates from "./pages/Candidates";
import Roles from "./pages/Roles";
import Matching from "./pages/Matching";
import CandidateDetail from "./pages/CandidateDetail";
import LandingPage from "./pages/LandingPage";
import Settings from "./pages/Settings";
import Help from "./pages/Help";

/* ─── Contexts ───────────────────────────────────────────────────────────────── */
export const ThemeContext = createContext({ theme: "dark", toggleTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);

export const LayoutContext = createContext({
  sidebarOpen: false,
  sidebarCollapsed: false,
  isMobile: false,
  setSidebarOpen: () => {},
  toggleCollapse: () => {},
});
export const useLayout = () => useContext(LayoutContext);

/* ─── App Shell (dashboard layout) ──────────────────────────────────────────── */
function AppShell({ desktopSidebarWidth, isMobile, sidebarOpen, setSidebarOpen }) {
  return (
    <div id="app-shell" style={{ display: "flex", minHeight: "100vh" }}>

      {/* Video background */}
      <div className="video-bg-wrapper">
        <video autoPlay muted loop playsInline>
          <source src="/bg.mp4" type="video/mp4" />
        </video>
        <div className="video-bg-overlay" />
      </div>

      <Sidebar />

      {/* Mobile backdrop */}
      {isMobile && sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed", inset: 0, zIndex: 35,
            background: "rgba(0,0,0,0.6)",
            backdropFilter: "blur(3px)",
            animation: "fadeIn 0.2s ease",
          }}
        />
      )}

      {/* Right column: Navbar + content */}
      <div
        style={{
          flex: 1, display: "flex", flexDirection: "column", minWidth: 0,
          marginLeft: isMobile ? 0 : desktopSidebarWidth,
          transition: "margin-left 0.3s cubic-bezier(0.4,0,0.2,1)",
          position: "relative", zIndex: 1,
        }}
      >
        <Navbar />

        <main
          style={{
            flex: 1, padding: "1.5rem", overflowX: "hidden",
            animation: "pageEnter 0.3s ease",
          }}
        >
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/candidates" element={<Candidates />} />
            <Route path="/candidate/:id" element={<CandidateDetail />} />
            <Route path="/roles" element={<Roles />} />
            <Route path="/matching" element={<Matching />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/help" element={<Help />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

/* ─── Route Wrapper (decides landing vs app shell) ───────────────────────────── */
function RouteWrapper({ desktopSidebarWidth, isMobile, sidebarOpen, setSidebarOpen }) {
  const location = useLocation();
  const isLanding = location.pathname === "/";

  if (isLanding) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
      </Routes>
    );
  }

  return (
    <AppShell
      desktopSidebarWidth={desktopSidebarWidth}
      isMobile={isMobile}
      sidebarOpen={sidebarOpen}
      setSidebarOpen={setSidebarOpen}
    >
      {/* Routes are inside AppShell */}
    </AppShell>
  );
}

/* ─── App Root ───────────────────────────────────────────────────────────────── */
export default function App() {
  const [theme, setTheme]                         = useState(() => localStorage.getItem("tm-theme") || "dark");
  const [sidebarCollapsed, setSidebarCollapsed]   = useState(false);
  const [sidebarOpen, setSidebarOpen]             = useState(false);
  const [isMobile, setIsMobile]                   = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const handler = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false);
    };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === "dark" ? "light" : "dark";
      localStorage.setItem("tm-theme", next);
      return next;
    });
  };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const desktopSidebarWidth = sidebarCollapsed ? 64 : 240;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LayoutContext.Provider value={{
        sidebarOpen,
        sidebarCollapsed,
        isMobile,
        setSidebarOpen,
        toggleCollapse: () => setSidebarCollapsed(v => !v),
      }}>
        <BrowserRouter>
          <RouteWrapper
            desktopSidebarWidth={desktopSidebarWidth}
            isMobile={isMobile}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />

          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: "var(--card-bg)",
                color: "var(--text-primary)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                fontSize: "13px",
                backdropFilter: "blur(18px)",
              },
            }}
          />

          <style>{`
            @keyframes fadeIn   { from { opacity:0 }                        to { opacity:1 } }
            @keyframes pageEnter { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }
          `}</style>
        </BrowserRouter>
      </LayoutContext.Provider>
    </ThemeContext.Provider>
  );
}