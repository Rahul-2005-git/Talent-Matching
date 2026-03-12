import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, Briefcase, Zap,
  Brain, Settings, HelpCircle, Sparkles,
  PanelLeftClose, PanelLeftOpen, X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useLayout } from "../App";

const NAV_MAIN = [
  { to: "/",           icon: LayoutDashboard, label: "Dashboard",    badge: null,  color: "#6366f1" },
  { to: "/candidates", icon: Users,           label: "Candidates",   badge: "124", color: "#8b5cf6" },
  { to: "/roles",      icon: Briefcase,       label: "Job Roles",    badge: "8",   color: "#06b6d4" },
  { to: "/matching",   icon: Zap,             label: "Run Matching", badge: "New", color: "#10b981" },
];

const NAV_TOOLS = [
  { to: "/settings", icon: Settings,   label: "Settings",  badge: null, color: "#6b7280" },
  { to: "/help",     icon: HelpCircle, label: "Help",      badge: null, color: "#6b7280" },
];

/* ─── Tooltip (collapsed desktop only) ──────────────────────────────────────── */
function Tooltip({ label, badge }) {
  return (
    <div
      style={{
        position: "absolute", left: "calc(100% + 10px)", top: "50%",
        transform: "translateY(-50%)", zIndex: 100, pointerEvents: "none",
        animation: "tooltipIn 0.15s ease",
      }}
    >
      <div style={{
        display: "flex", alignItems: "center", gap: 6,
        padding: "6px 12px", borderRadius: 10, whiteSpace: "nowrap",
        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
        backdropFilter: "blur(20px)", color: "var(--text-primary)",
        fontSize: 12, fontWeight: 600, boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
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
        borderTop: "5px solid transparent",
        borderBottom: "5px solid transparent",
        borderRight: "5px solid var(--glass-border)",
      }} />
    </div>
  );
}

/* ─── Nav Item ───────────────────────────────────────────────────────────────── */
function NavItem({ to, icon: Icon, label, badge, color, collapsed, onNavClick }) {
  const [hovered, setHovered] = useState(false);
  const location = useLocation();
  const isActive = to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <div
      style={{ position: "relative", margin: "2px 8px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <NavLink
        to={to}
        end={to === "/"}
        onClick={onNavClick}
        style={{
          display: "flex", alignItems: "center",
          gap: collapsed ? 0 : 10,
          padding: collapsed ? "10px 0" : "10px 12px",
          justifyContent: collapsed ? "center" : "flex-start",
          borderRadius: 12,
          textDecoration: "none",
          transition: "all 0.2s ease",
          background: isActive ? `${color}18` : hovered ? "var(--border)" : "transparent",
          color: isActive ? color : hovered ? "var(--text-secondary)" : "var(--text-muted)",
          borderLeft: `3px solid ${isActive ? color : "transparent"}`,
          transform: hovered && !isActive ? "translateX(2px)" : "none",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Ripple bg on active */}
        {isActive && (
          <div style={{
            position: "absolute", inset: 0, borderRadius: 12,
            background: `radial-gradient(circle at 30% 50%, ${color}14, transparent 70%)`,
            pointerEvents: "none",
          }} />
        )}

        {/* Icon */}
        <div style={{
          width: 32, height: 32, borderRadius: 10, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: isActive ? `${color}22` : hovered ? `${color}10` : "transparent",
          transition: "background 0.2s",
        }}>
          <Icon size={16} />
        </div>

        {/* Label */}
        {!collapsed && (
          <span style={{
            flex: 1, fontSize: 13,
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: isActive ? 600 : 500,
            whiteSpace: "nowrap", overflow: "hidden",
          }}>
            {label}
          </span>
        )}

        {/* Badge */}
        {!collapsed && badge && (
          <span style={{
            fontSize: 10, fontWeight: 700, padding: "2px 7px",
            borderRadius: 99, flexShrink: 0,
            background: badge === "New" ? `${color}22` : "var(--border)",
            color: badge === "New" ? color : "var(--text-muted)",
            border: badge === "New" ? `1px solid ${color}40` : "none",
          }}>{badge}</span>
        )}
      </NavLink>

      {/* Tooltip when collapsed */}
      {collapsed && hovered && <Tooltip label={label} badge={badge} />}
    </div>
  );
}

/* ─── Divider ───────────────────────────────────────────────────────────────── */
function Divider({ label, collapsed }) {
  return (
    <div style={{ padding: collapsed ? "8px 16px" : "8px 20px", display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
      {!collapsed && (
        <span style={{
          fontSize: 9, fontWeight: 700, textTransform: "uppercase",
          letterSpacing: "0.12em", color: "var(--text-muted)",
          fontFamily: "'Syne', sans-serif", whiteSpace: "nowrap",
        }}>{label}</span>
      )}
      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
    </div>
  );
}

/* ─── AI Banner ─────────────────────────────────────────────────────────────── */
function AIBanner() {
  return (
    <div style={{
      margin: "0 12px 12px",
      padding: "12px",
      borderRadius: 14,
      background: "linear-gradient(135deg, rgba(99,102,241,0.18), rgba(139,92,246,0.18))",
      border: "1px solid rgba(99,102,241,0.28)",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "absolute", top: -12, right: -12,
        width: 60, height: 60, borderRadius: "50%",
        background: "#6366f1", filter: "blur(20px)", opacity: 0.25,
      }} />
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10, position: "relative" }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8, flexShrink: 0,
          background: "rgba(99,102,241,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Sparkles size={14} color="#a5b4fc" />
        </div>
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, color: "#a5b4fc", fontFamily: "'Syne', sans-serif", margin: 0 }}>
            AI Engine Active
          </p>
          <p style={{ fontSize: 11, color: "rgba(165,180,252,0.6)", margin: "2px 0 0", lineHeight: 1.4 }}>
            124 candidates ready
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Footer User ───────────────────────────────────────────────────────────── */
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
        boxShadow: hovered ? "0 2px 12px var(--accent-glow)" : "none",
        transition: "box-shadow 0.2s",
      }}>
        HR
      </div>
      {!collapsed && (
        <div style={{ flex: 1, textAlign: "left", overflow: "hidden" }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
            HR Admin
          </p>
          <p style={{ fontSize: 10, color: "var(--text-muted)", margin: 0 }}>
            hr@talentmatch.ai
          </p>
        </div>
      )}
      {!collapsed && (
        <Settings
          size={13}
          style={{
            color: "var(--text-muted)", flexShrink: 0,
            opacity: hovered ? 1 : 0, transition: "opacity 0.2s",
          }}
        />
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
        // Mobile: fixed drawer that slides in
        position: "fixed", top: 0, left: 0, bottom: 0,
        width: 260, zIndex: 40,
        transform: sidebarOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
      }
    : {
        // Desktop: fixed left column, always visible
        position: "fixed", top: 0, left: 0, bottom: 0,
        width, zIndex: 40,
        transition: "width 0.3s cubic-bezier(0.4,0,0.2,1)",
      };

  return (
    <aside
      style={{
        ...sidebarStyle,
        display: "flex", flexDirection: "column",
        background: "var(--sidebar-bg)",
        borderRight: "1px solid var(--border)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
      }}
    >
      {/* ── Logo row ── */}
      <div style={{
        display: "flex", alignItems: "center",
        gap: 10, padding: collapsed ? "18px 0" : "16px 16px",
        justifyContent: collapsed ? "center" : "flex-start",
        borderBottom: "1px solid var(--border)", flexShrink: 0,
      }}>
        {/* Logo icon */}
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "var(--accent-gradient)",
          boxShadow: "0 4px 14px var(--accent-glow)",
        }}>
          <Brain size={18} color="#fff" />
        </div>

        {/* Brand text */}
        {!collapsed && (
          <div style={{ flex: 1, overflow: "hidden", animation: "fadeSlide 0.2s ease" }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
              TalentMatch
            </p>
            <p style={{ fontSize: 10, color: "var(--text-muted)", margin: 0 }}>
              AI Powered
            </p>
          </div>
        )}

        {/* Desktop collapse button */}
        {!isMobile && !collapsed && (
          <button
            onClick={toggleCollapse}
            title="Collapse"
            style={{
              width: 26, height: 26, borderRadius: 8, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--border)", border: "none",
              color: "var(--text-muted)", cursor: "pointer",
              transition: "background 0.15s",
            }}
          >
            <PanelLeftClose size={13} />
          </button>
        )}

        {/* Mobile close button */}
        {isMobile && (
          <button
            onClick={() => setSidebarOpen(false)}
            style={{
              marginLeft: "auto", width: 28, height: 28, borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--border)", border: "none",
              color: "var(--text-muted)", cursor: "pointer",
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, overflowY: "auto", overflowX: "hidden", paddingTop: 8 }}>
        {/* Main section label */}
        {!collapsed && (
          <p style={{
            fontSize: 9, fontWeight: 700, textTransform: "uppercase",
            letterSpacing: "0.12em", color: "var(--text-muted)",
            fontFamily: "'Syne', sans-serif",
            padding: "4px 20px 6px",
          }}>Menu</p>
        )}

        {NAV_MAIN.map(({ to, icon, label, badge, color }, i) => (
          <div key={to} style={{ animation: `fadeSlide 0.3s ease ${i * 50}ms both` }}>
            <NavItem
              to={to} icon={icon} label={label} badge={badge} color={color}
              collapsed={collapsed}
              onNavClick={isMobile ? () => setSidebarOpen(false) : undefined}
            />
          </div>
        ))}

        <Divider label="Tools" collapsed={collapsed} />

        {NAV_TOOLS.map(({ to, icon, label, badge, color }, i) => (
          <div key={to} style={{ animation: `fadeSlide 0.3s ease ${(NAV_MAIN.length + i) * 50}ms both` }}>
            <NavItem
              to={to} icon={icon} label={label} badge={badge} color={color}
              collapsed={collapsed}
              onNavClick={isMobile ? () => setSidebarOpen(false) : undefined}
            />
          </div>
        ))}
      </nav>

      {/* ── AI Banner (desktop expanded only) ── */}
      {!collapsed && !isMobile && <AIBanner />}

      {/* ── Footer user ── */}
      <FooterUser collapsed={collapsed} />

      {/* ── Expand button (desktop collapsed only) ── */}
      {!isMobile && collapsed && (
        <button
          onClick={toggleCollapse}
          title="Expand sidebar"
          style={{
            width: "100%", padding: "14px 0",
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "transparent", border: "none",
            borderTop: "1px solid var(--border)",
            color: "var(--text-muted)", cursor: "pointer",
            transition: "background 0.15s",
          }}
        >
          <PanelLeftOpen size={15} />
        </button>
      )}

      <style>{`
        @keyframes fadeSlide {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes tooltipIn {
          from { opacity: 0; transform: translateY(-50%) translateX(-4px); }
          to   { opacity: 1; transform: translateY(-50%) translateX(0); }
        }
      `}</style>
    </aside>
  );
}