// import { useState, createContext, useContext, useEffect } from "react";
// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import { Toaster } from "react-hot-toast";
// import Sidebar from "./components/Sidebar";
// import Navbar from "./components/Navbar";
// import Dashboard from "./pages/Dashboard";
// import Candidates from "./pages/Candidates";
// import Roles from "./pages/Roles";
// import Matching from "./pages/Matching";
// import CandidateDetail from "./pages/CandidateDetail";

// // ─── Theme Context ────────────────────────────────────────────────────────────
// export const ThemeContext = createContext({ theme: "dark", toggleTheme: () => {} });
// export const useTheme = () => useContext(ThemeContext);

// export default function App() {
//   const [collapsed, setCollapsed] = useState(false);
//   const [theme, setTheme] = useState(() => localStorage.getItem("tm-theme") || "dark");

//   const mainMargin = collapsed ? "4rem" : "15rem";

//   const toggleTheme = () => {
//     setTheme(prev => {
//       const next = prev === "dark" ? "light" : "dark";
//       localStorage.setItem("tm-theme", next);
//       return next;
//     });
//   };

//   useEffect(() => {
//     document.documentElement.setAttribute("data-theme", theme);
//   }, [theme]);

//   return (
//     <ThemeContext.Provider value={{ theme, toggleTheme }}>
//       <BrowserRouter>
//         {/* ── Video Background ── */}
//         <div className="video-bg-wrapper">
//           <video autoPlay muted loop playsInline>
//             <source src="/bg.mp4" type="video/mp4" />
//           </video>
//           <div className="video-bg-overlay" />
//         </div>

//         {/* ── App Shell ── */}
//         <div id="app-shell">
//           <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
//           <Navbar sidebarCollapsed={collapsed} />

//           <main
//             className="min-h-screen pt-16 p-6 transition-all duration-300"
//             style={{ marginLeft: mainMargin }}
//           >
//             <Routes>
//               <Route path="/" element={<Dashboard />} />
//               <Route path="/candidates" element={<Candidates />} />
//               <Route path="/candidate/:id" element={<CandidateDetail />} />
//               <Route path="/roles" element={<Roles />} />
//               <Route path="/matching" element={<Matching />} />
//             </Routes>
//           </main>

//           <Toaster
//             position="top-right"
//             toastOptions={{
//               style: {
//                 background: "var(--card-bg)",
//                 color: "var(--text-primary)",
//                 border: "1px solid var(--border)",
//                 borderRadius: "10px",
//                 fontSize: "13px",
//                 backdropFilter: "blur(18px)",
//               },
//             }}
//           />
//         </div>
//       </BrowserRouter>
//     </ThemeContext.Provider>
//   );
// }

import { useState, createContext, useContext, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Candidates from "./pages/Candidates";
import Roles from "./pages/Roles";
import Matching from "./pages/Matching";
import CandidateDetail from "./pages/CandidateDetail";

export const ThemeContext = createContext({ theme: "dark", toggleTheme: () => {} });
export const useTheme = () => useContext(ThemeContext);

export const LayoutContext = createContext({
  sidebarOpen: true,
  sidebarCollapsed: false,
  isMobile: false,
  setSidebarOpen: () => {},
  toggleCollapse: () => {},
});
export const useLayout = () => useContext(LayoutContext);

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("tm-theme") || "dark");

  // Desktop: sidebar can collapse to icon-only mode
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // Mobile: sidebar drawer open/closed
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Responsive
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);

  useEffect(() => {
    const handler = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (!mobile) setSidebarOpen(false); // close drawer when resizing to desktop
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

  // On desktop the sidebar is always visible; collapsed = icon-only (64px), expanded = 240px
  const desktopSidebarWidth = sidebarCollapsed ? 64 : 240;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LayoutContext.Provider value={{ sidebarOpen, sidebarCollapsed, isMobile, setSidebarOpen, toggleCollapse: () => setSidebarCollapsed(v => !v) }}>
        <BrowserRouter>
          {/* ── Video Background (behind everything) ── */}
          <div className="video-bg-wrapper">
            <video autoPlay muted loop playsInline>
              <source src="/bg.mp4" type="video/mp4" />
            </video>
            <div className="video-bg-overlay" />
          </div>

          {/* ── App Shell: true side-by-side flex layout ── */}
          <div id="app-shell" style={{ display: "flex", minHeight: "100vh" }}>

            {/* ── Sidebar (desktop always visible, mobile as drawer) ── */}
            <Sidebar />

            {/* ── Mobile backdrop ── */}
            {isMobile && sidebarOpen && (
              <div
                onClick={() => setSidebarOpen(false)}
                style={{
                  position: "fixed", inset: 0, zIndex: 35,
                  background: "rgba(0,0,0,0.55)",
                  backdropFilter: "blur(2px)",
                  animation: "fadeIn 0.2s ease",
                }}
              />
            )}

            {/* ── Right side: navbar + page content stacked ── */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minWidth: 0,
                marginLeft: isMobile ? 0 : desktopSidebarWidth,
                transition: "margin-left 0.3s ease",
              }}
            >
              <Navbar />

              <main style={{ flex: 1, padding: "1.5rem", overflowX: "hidden" }}>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/candidates" element={<Candidates />} />
                  <Route path="/candidate/:id" element={<CandidateDetail />} />
                  <Route path="/roles" element={<Roles />} />
                  <Route path="/matching" element={<Matching />} />
                </Routes>
              </main>
            </div>
          </div>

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
            @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
          `}</style>
        </BrowserRouter>
      </LayoutContext.Provider>
    </ThemeContext.Provider>
  );
}