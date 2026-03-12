import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, Briefcase, Zap,
  Brain, Settings, HelpCircle, Sparkles,
  PanelLeftClose, PanelLeftOpen, X, Home,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useLayout } from "../App";

const NAV_MAIN = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard",    badge: null,  color: "#6366f1" },
  { to: "/candidates",icon: Users,           label: "Candidates",   badge: "124", color: "#8b5cf6" },
  { to: "/roles",     icon: Briefcase,       label: "Job Roles",    badge: null,  color: "#06b6d4" },
  { to: "/matching",  icon: Zap,             label: "Run Matching", badge: "New", color: "#10b981" },
];

const NAV_TOOLS = [
  { to: "/settings", icon: Settings,   label: "Settings", badge: null, color: "#94a3b8" },
  { to: "/help",     icon: HelpCircle, label: "Help",     badge: null, color: "#94a3b8" },
];

/* ─── Tooltip ────────────────────────────────────────────────────────────────── */
function Tooltip({ label, badge }) {
  return (
    <div style={{
      position: "absolute", left: "calc(100% + 12px)", top: "50%",
      transform: "translateY(-50%)", zIndex: 100, pointerEvents: "none",
      animation: "tooltipIn 0.15s ease",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "6px 12px", borderRadius: 10, whiteSpace: "nowrap",
        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
        backdropFilter: "blur(20px)", color: "var(--text-primary)",
        fontSize: 12, fontWeight: 600,
        boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        fontFamily: "'DM Sans', sans-serif",
      }}>
        {label}
        {badge && (
          <span style={{
            background: "var(--accent)", color: "#fff",
            borderRadius: 99, padding: "1px 6px", fontSize: 9, fontWeight: 700,
          }}>{badge}</span>
        )}
      </div>
      {/* Arrow */}
      <div style={{
        position: "absolute", top: "50%", left: -5,
        transform: "translateY(-50%)",
        width: 0, height: 0,
        borderTop: "5px solid transparent",
        borderBottom: "5px solid transparent",
        borderRight: "5px solid var(--glass-border)",
      }} />
    </div>
  );
}

/* ─── Nav Item ───────────────────────────────────────────────────────────────── */
function NavItem({ to, icon: Icon, label, badge, color, collapsed, onNavClick, index }) {
  const [hovered, setHovered] = useState(false);
  const location = useLocation();
  const isActive = location.pathname.startsWith(to);

  return (
    <div
      style={{ position: "relative", margin: "1px 8px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <NavLink
        to={to}
        onClick={onNavClick}
        style={{
          display: "flex", alignItems: "center",
          gap: collapsed ? 0 : 10,
          padding: collapsed ? "11px 0" : "10px 12px",
          justifyContent: collapsed ? "center" : "flex-start",
          borderRadius: 12,
          textDecoration: "none",
          transition: "all 0.2s ease",
          background: isActive ? `${color}1a` : hovered ? "var(--card-hover)" : "transparent",
          color: isActive ? color : hovered ? "var(--text-secondary)" : "var(--text-muted)",
          position: "relative", overflow: "hidden",
          borderLeft: `2px solid ${isActive ? color : "transparent"}`,
          animation: `navItemIn 0.35s ease ${index * 45}ms both`,
        }}
      >
        {/* Active radial glow */}
        {isActive && (
          <div style={{
            position: "absolute", inset: 0, borderRadius: 12, pointerEvents: "none",
            background: `radial-gradient(ellipse at 20% 50%, ${color}18 0%, transparent 65%)`,
          }} />
        )}

        {/* Icon bubble */}
        <div style={{
          width: 32, height: 32, borderRadius: 10, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: isActive ? `${color}22` : hovered ? `${color}12` : "transparent",
          transition: "background 0.2s, transform 0.2s",
          transform: hovered && !isActive ? "scale(1.08)" : "scale(1)",
          position: "relative",
        }}>
          <Icon size={15} />
          {/* Pulse ring on active */}
          {isActive && (
            <div style={{
              position: "absolute", inset: -2, borderRadius: 12,
              border: `1px solid ${color}35`,
            }} />
          )}
        </div>

        {/* Label */}
        {!collapsed && (
          <span style={{
            flex: 1, fontSize: 13,
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: isActive ? 700 : 500,
            whiteSpace: "nowrap", overflow: "hidden",
            letterSpacing: isActive ? "0.01em" : "normal",
          }}>
            {label}
          </span>
        )}

        {/* Badge */}
        {!collapsed && badge && (
          <span style={{
            fontSize: 9, fontWeight: 700, padding: "2px 7px",
            borderRadius: 99, flexShrink: 0, letterSpacing: "0.03em",
            background: badge === "New" ? `${color}20` : "var(--border)",
            color: badge === "New" ? color : "var(--text-muted)",
            border: badge === "New" ? `1px solid ${color}35` : "none",
          }}>{badge}</span>
        )}
      </NavLink>

      {collapsed && hovered && <Tooltip label={label} badge={badge} />}
    </div>
  );
}

/* ─── Section Divider ────────────────────────────────────────────────────────── */
function SectionDivider({ label, collapsed }) {
  return (
    <div style={{ padding: collapsed ? "10px 14px" : "10px 20px", display: "flex", alignItems: "center", gap: 8 }}>
      {!collapsed && (
        <span style={{
          fontSize: 9, fontWeight: 700, textTransform: "uppercase",
          letterSpacing: "0.14em", color: "var(--text-muted)",
          fontFamily: "'Syne', sans-serif", whiteSpace: "nowrap",
        }}>{label}</span>
      )}
      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
    </div>
  );
}

/* ─── AI Pulse Banner ────────────────────────────────────────────────────────── */
function AIBanner() {
  const [pulse, setPulse] = useState(false);
  useEffect(() => {
    const t = setInterval(() => setPulse(p => !p), 2500);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      margin: "0 10px 10px", padding: "13px 12px", borderRadius: 14,
      background: "linear-gradient(135deg,rgba(99,102,241,0.16),rgba(139,92,246,0.16))",
      border: "1px solid rgba(99,102,241,0.25)",
      position: "relative", overflow: "hidden",
      animation: "bannerIn 0.4s ease 0.6s both",
    }}>
      {/* Animated bg glow */}
      <div style={{
        position: "absolute", top: -16, right: -16,
        width: 72, height: 72, borderRadius: "50%",
        background: "#6366f1", filter: "blur(22px)",
        opacity: pulse ? 0.28 : 0.16,
        transition: "opacity 1.2s ease",
        pointerEvents: "none",
      }} />

      <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
        <div style={{
          width: 32, height: 32, borderRadius: 9, flexShrink: 0,
          background: "rgba(99,102,241,0.25)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Sparkles size={14} color="#a5b4fc" />
        </div>
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#a5b4fc", fontFamily: "'Syne', sans-serif", margin: 0, lineHeight: 1 }}>
            AI Engine Active
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
            <div style={{
              width: 6, height: 6, borderRadius: "50%",
              background: "#22c55e",
              boxShadow: pulse ? "0 0 0 4px rgba(34,197,94,0.2)" : "0 0 0 0px rgba(34,197,94,0)",
              transition: "box-shadow 1.2s ease",
            }} />
            <p style={{ fontSize: 10, color: "rgba(165,180,252,0.6)", margin: 0 }}>
              124 candidates ready
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── User Footer ────────────────────────────────────────────────────────────── */
function FooterUser({ collapsed }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width: "100%", display: "flex", alignItems: "center",
        gap: collapsed ? 0 : 10,
        justifyContent: collapsed ? "center" : "flex-start",
        padding: collapsed ? "14px 0" : "12px 16px",
        background: hovered ? "var(--card-hover)" : "transparent",
        border: "none", borderTop: "1px solid var(--border)",
        cursor: "pointer", transition: "background 0.2s",
        flexShrink: 0,
      }}
    >
      <div style={{
        width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "var(--accent-gradient)", color: "#fff",
        fontSize: 11, fontWeight: 700, fontFamily: "'Syne', sans-serif",
        boxShadow: hovered ? "0 2px 14px var(--accent-glow)" : "none",
        transition: "box-shadow 0.2s",
      }}>HR</div>

      {!collapsed && (
        <>
          <div style={{ flex: 1, textAlign: "left", overflow: "hidden", minWidth: 0 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif", lineHeight: 1.2 }}>
              HR Admin
            </p>
            <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "2px 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              hr@talentmatch.ai
            </p>
          </div>
          <Settings
            size={13}
            style={{
              color: "var(--text-muted)", flexShrink: 0,
              opacity: hovered ? 1 : 0, transition: "opacity 0.2s",
            }}
          />
        </>
      )}
    </button>
  );
}

/* ─── Sidebar ───────────────────────────────────────────────────────────────── */
export default function Sidebar() {
  const { sidebarCollapsed, sidebarOpen, isMobile, setSidebarOpen, toggleCollapse } = useLayout();
  const collapsed = !isMobile && sidebarCollapsed;
  const width = collapsed ? 64 : 240;

  const sidebarStyle = isMobile
    ? {
        position: "fixed", top: 0, left: 0, bottom: 0,
        width: 260, zIndex: 40,
        transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
      }
    : {
        position: "fixed", top: 0, left: 0, bottom: 0,
        width, zIndex: 40,
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
      };

  return (
    <aside style={{
      ...sidebarStyle,
      display: "flex", flexDirection: "column",
      background: "var(--sidebar-bg)",
      borderRight: "1px solid var(--border)",
      backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
    }}>

      {/* ── Logo Row ── */}
      <div style={{
        display: "flex", alignItems: "center",
        gap: 10, padding: collapsed ? "18px 0" : "16px 16px",
        justifyContent: collapsed ? "center" : "flex-start",
        borderBottom: "1px solid var(--border)", flexShrink: 0,
        minHeight: 64,
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 11, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "var(--accent-gradient)",
          boxShadow: "0 4px 16px var(--accent-glow)",
        }}>
          <Brain size={18} color="#fff" />
        </div>

        {!collapsed && (
          <div style={{ flex: 1, overflow: "hidden", animation: "fadeIn 0.2s ease" }}>
            <p style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif", lineHeight: 1.2 }}>
              TalentMatch
            </p>
            <p style={{ fontSize: 9, color: "var(--accent)", margin: "1px 0 0", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
              AI Powered
            </p>
          </div>
        )}

        {/* Desktop collapse */}
        {!isMobile && !collapsed && (
          <button onClick={toggleCollapse} title="Collapse" style={{
            width: 26, height: 26, borderRadius: 8, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--border)", border: "none",
            color: "var(--text-muted)", cursor: "pointer",
            transition: "background 0.15s, color 0.15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "var(--card-hover)"; e.currentTarget.style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}
          >
            <PanelLeftClose size={13} />
          </button>
        )}

        {/* Mobile close */}
        {isMobile && (
          <button onClick={() => setSidebarOpen(false)} style={{
            marginLeft: "auto", width: 28, height: 28, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-hover)", border: "none",
            color: "var(--text-muted)", cursor: "pointer",
          }}>
            <X size={14} />
          </button>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: "10px 0 0" }}>

        {!collapsed && (
          <p style={{
            fontSize: 9, fontWeight: 700, textTransform: "uppercase",
            letterSpacing: "0.14em", color: "var(--text-muted)",
            fontFamily: "'Syne', sans-serif",
            padding: "0 20px 6px", margin: 0,
          }}>Navigation</p>
        )}

        {NAV_MAIN.map(({ to, icon, label, badge, color }, i) => (
          <NavItem
            key={to} to={to} icon={icon} label={label} badge={badge} color={color}
            collapsed={collapsed} index={i}
            onNavClick={isMobile ? () => setSidebarOpen(false) : undefined}
          />
        ))}

        <SectionDivider label="Tools" collapsed={collapsed} />

        {NAV_TOOLS.map(({ to, icon, label, badge, color }, i) => (
          <NavItem
            key={to} to={to} icon={icon} label={label} badge={badge} color={color}
            collapsed={collapsed} index={NAV_MAIN.length + i}
            onNavClick={isMobile ? () => setSidebarOpen(false) : undefined}
          />
        ))}

        {/* Landing page shortcut */}
        {!collapsed && (
          <div style={{ margin: "8px 8px 0" }}>
            <NavLink to="/" style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 12px", borderRadius: 10,
              background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.15)",
              textDecoration: "none", transition: "all 0.2s",
              color: "var(--text-muted)",
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)"; e.currentTarget.style.color = "var(--accent)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(99,102,241,0.15)"; e.currentTarget.style.color = "var(--text-muted)"; }}
            >
              <Home size={12} />
              <span style={{ fontSize: 11, fontWeight: 500, fontFamily: "'DM Sans', sans-serif" }}>Back to Landing</span>
            </NavLink>
          </div>
        )}
      </nav>

      {/* AI Banner */}
      {!collapsed && !isMobile && <AIBanner />}

      {/* Footer user */}
      <FooterUser collapsed={collapsed} />

      {/* Expand button (collapsed desktop) */}
      {!isMobile && collapsed && (
        <button onClick={toggleCollapse} title="Expand" style={{
          width: "100%", padding: "14px 0",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "transparent", border: "none",
          borderTop: "1px solid var(--border)",
          color: "var(--text-muted)", cursor: "pointer",
          transition: "background 0.15s, color 0.15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "var(--card-hover)"; e.currentTarget.style.color = "var(--text-primary)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--text-muted)"; }}
        >
          <PanelLeftOpen size={15} />
        </button>
      )}

      <style>{`
        @keyframes navItemIn {
          from { opacity: 0; transform: translateX(-10px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes tooltipIn {
          from { opacity: 0; transform: translateY(-50%) translateX(-6px); }
          to   { opacity: 1; transform: translateY(-50%) translateX(0); }
        }
        @keyframes bannerIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </aside>
  );
}