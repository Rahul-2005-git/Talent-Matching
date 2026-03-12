import {
  Bell, Search, Moon, Sun, X, ChevronDown,
  Settings, LogOut, User, Sparkles, Check,
  Menu, ExternalLink, Brain,
} from "lucide-react";
import { useTheme, useLayout } from "../App";
import { useLocation, Link } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

const ROUTE_MAP = {
  "/dashboard": { label: "Dashboard",    sub: "Your pipeline at a glance",   emoji: "📊" },
  "/candidates":{ label: "Candidates",   sub: "Browse & manage talent pool",  emoji: "👥" },
  "/roles":     { label: "Job Roles",    sub: "Active openings & criteria",   emoji: "💼" },
  "/matching":  { label: "Run Matching", sub: "AI-powered scoring engine",    emoji: "⚡" },
  "/settings":  { label: "Settings",     sub: "Configure your workspace",     emoji: "⚙️"  },
  "/help":      { label: "Help & Docs",  sub: "Guides, FAQs & resources",     emoji: "📖" },
};

const NOTIFS = [
  { id: 1, title: "New match found",    desc: "3 candidates matched for Senior React Dev", time: "2m ago",  read: false, color: "#6366f1", icon: "🎯" },
  { id: 2, title: "Run completed",      desc: "Matching run for Product Manager finished",  time: "18m ago", read: false, color: "#10b981", icon: "✅" },
  { id: 3, title: "Candidate added",    desc: "Priya Sharma uploaded her profile",          time: "1h ago",  read: true,  color: "#8b5cf6", icon: "👤" },
  { id: 4, title: "Role updated",       desc: "Frontend Engineer role requirements changed", time: "3h ago",  read: true,  color: "#f59e0b", icon: "✏️" },
];

function useOutsideClick(ref, fn) {
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) fn(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, fn]);
}

/* ─── Search Bar ─────────────────────────────────────────────────────────────── */
function SearchBar() {
  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  // ⌘K shortcut
  useEffect(() => {
    const h = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "7px 12px", borderRadius: 11,
      background: focused ? "var(--card-hover)" : "var(--card-bg)",
      border: `1px solid ${focused ? "var(--accent)" : "var(--border)"}`,
      boxShadow: focused ? "0 0 0 3px var(--accent-glow)" : "none",
      width: focused ? 260 : 190,
      transition: "all 0.25s cubic-bezier(0.4,0,0.2,1)",
    }}>
      <Search size={13} style={{
        color: focused ? "var(--accent)" : "var(--text-muted)",
        flexShrink: 0, transition: "color 0.2s",
      }} />
      <input
        ref={inputRef}
        value={query}
        onChange={e => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Search…"
        style={{
          background: "transparent", border: "none", outline: "none",
          fontSize: 13, color: "var(--text-primary)",
          fontFamily: "'DM Sans', sans-serif", width: "100%",
        }}
      />
      {query
        ? <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0, display: "flex" }}>
            <X size={11} />
          </button>
        : !focused && (
          <span style={{
            fontSize: 10, padding: "1px 6px", borderRadius: 5,
            background: "var(--border)", color: "var(--text-muted)",
            fontFamily: "monospace", flexShrink: 0, letterSpacing: 0,
          }}>⌘K</span>
        )
      }
    </div>
  );
}

/* ─── Notification Panel ─────────────────────────────────────────────────────── */
function NotifPanel({ onClose }) {
  const [notifs, setNotifs] = useState(NOTIFS);
  const unread = notifs.filter(n => !n.read).length;

  return (
    <div style={{
      position: "absolute", top: "calc(100% + 8px)", right: 0,
      width: 330, borderRadius: 18, overflow: "hidden", zIndex: 60,
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
      boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
      animation: "panelIn 0.2s cubic-bezier(0.4,0,0.2,1)",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "14px 16px", borderBottom: "1px solid var(--border)",
        background: "var(--card-hover)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif" }}>
            Notifications
          </span>
          {unread > 0 && (
            <span style={{
              fontSize: 10, fontWeight: 700, padding: "2px 7px",
              borderRadius: 99, background: "var(--accent)", color: "#fff",
            }}>{unread} new</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
          {unread > 0 && (
            <button
              onClick={() => setNotifs(n => n.map(x => ({ ...x, read: true })))}
              style={{
                background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                cursor: "pointer", color: "var(--accent)", padding: "3px 8px",
                borderRadius: 7, fontSize: 11, display: "flex", alignItems: "center", gap: 3,
              }}
            >
              <Check size={10} /> Mark all read
            </button>
          )}
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "var(--text-muted)", padding: 2, display: "flex",
          }}>
            <X size={14} />
          </button>
        </div>
      </div>

      {/* List */}
      <div style={{ maxHeight: 300, overflowY: "auto" }}>
        {notifs.map((n, i) => (
          <button
            key={n.id}
            onClick={() => setNotifs(ns => ns.map(x => x.id === n.id ? { ...x, read: true } : x))}
            style={{
              width: "100%", display: "flex", alignItems: "flex-start", gap: 12,
              padding: "12px 16px", background: n.read ? "none" : `${n.color}06`,
              border: "none", borderBottom: "1px solid var(--border-subtle)",
              cursor: "pointer", textAlign: "left", transition: "background 0.15s",
              animation: `notifIn 0.25s ease ${i * 50}ms both`,
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
            onMouseLeave={e => e.currentTarget.style.background = n.read ? "none" : `${n.color}06`}
          >
            {/* Icon */}
            <div style={{
              width: 34, height: 34, borderRadius: 10, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: n.color + "1a", border: `1px solid ${n.color}25`,
              fontSize: 15, marginTop: 1,
            }}>
              {n.icon}
            </div>
            {/* Text */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif" }}>
                  {n.title}
                </span>
                {!n.read && (
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: n.color, flexShrink: 0, boxShadow: `0 0 6px ${n.color}` }} />
                )}
              </div>
              <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0, lineHeight: 1.45, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {n.desc}
              </p>
              <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "3px 0 0", opacity: 0.5 }}>{n.time}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: "10px 16px", textAlign: "center", borderTop: "1px solid var(--border)" }}>
        <button style={{
          fontSize: 12, color: "var(--accent)", background: "none", border: "none",
          cursor: "pointer", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4,
        }}>
          View all <ExternalLink size={11} />
        </button>
      </div>
    </div>
  );
}

/* ─── User Menu ──────────────────────────────────────────────────────────────── */
function UserMenu({ onClose }) {
  return (
    <div style={{
      position: "absolute", top: "calc(100% + 8px)", right: 0,
      width: 210, borderRadius: 16, overflow: "hidden", zIndex: 60,
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
      boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
      animation: "panelIn 0.2s cubic-bezier(0.4,0,0.2,1)",
    }}>
      {/* Profile header */}
      <div style={{
        padding: "14px 16px", borderBottom: "1px solid var(--border)",
        background: "linear-gradient(135deg,rgba(99,102,241,0.08),rgba(139,92,246,0.08))",
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <div style={{
          width: 38, height: 38, borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "var(--accent-gradient)", color: "#fff",
          fontSize: 12, fontWeight: 700, fontFamily: "'Syne', sans-serif",
          boxShadow: "0 2px 12px var(--accent-glow)", flexShrink: 0,
        }}>HR</div>
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
            HR Admin
          </p>
          <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "1px 0 0" }}>hr@talentmatch.ai</p>
        </div>
      </div>

      {/* Links */}
      <div style={{ padding: "6px 0" }}>
        {[
          { icon: User,     label: "My Profile", to: "/settings" },
          { icon: Settings, label: "Settings",   to: "/settings" },
          { icon: HelpCircle, label: "Help & Docs", to: "/help" },
        ].map(({ icon: Icon, label, to }) => (
          <Link
            key={label}
            to={to}
            onClick={onClose}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "9px 16px", color: "var(--text-secondary)", fontSize: 13,
              textDecoration: "none", transition: "background 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          >
            <Icon size={14} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
            {label}
          </Link>
        ))}
      </div>
      <div style={{ borderTop: "1px solid var(--border)", padding: "6px 0" }}>
        <button
          onClick={onClose}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "9px 16px", background: "none", border: "none",
            color: "#ef4444", fontSize: 13, cursor: "pointer", textAlign: "left",
            transition: "background 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
          onMouseLeave={e => e.currentTarget.style.background = "none"}
        >
          <LogOut size={14} style={{ flexShrink: 0 }} /> Sign out
        </button>
      </div>
    </div>
  );
}

// Fix missing import
const HelpCircle = ({ size, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" style={style}>
    <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

/* ─── Navbar ─────────────────────────────────────────────────────────────────── */
export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isMobile, setSidebarOpen } = useLayout();
  const location = useLocation();

  const [showNotifs, setShowNotifs] = useState(false);
  const [showUser, setShowUser] = useState(false);

  const unread = NOTIFS.filter(n => !n.read).length;
  const notifRef = useRef(null);
  const userRef  = useRef(null);

  useOutsideClick(notifRef, () => setShowNotifs(false));
  useOutsideClick(userRef,  () => setShowUser(false));

  // Find current route info
  const routeInfo = Object.entries(ROUTE_MAP).find(([path]) =>
    location.pathname === path || location.pathname.startsWith(path + "/")
  );
  const { label: pageTitle = "Page", sub: pageSub = "", emoji = "📄" } = routeInfo?.[1] ?? {};

  return (
    <header style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "0 20px", height: 60, flexShrink: 0,
      background: "var(--navbar-bg)",
      borderBottom: "1px solid var(--border)",
      backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
      position: "sticky", top: 0, zIndex: 30,
    }}>

      {/* ── Mobile hamburger ── */}
      {isMobile && (
        <button
          onClick={() => setSidebarOpen(true)}
          style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-bg)", border: "1px solid var(--border)",
            color: "var(--text-secondary)", cursor: "pointer",
            transition: "all 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
          onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
        >
          <Menu size={17} />
        </button>
      )}

      {/* ── Page title (desktop) ── */}
      {!isMobile && (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-bg)", border: "1px solid var(--border)",
            fontSize: 16,
          }}>
            {emoji}
          </div>
          <div>
            <h1 style={{
              fontSize: 15, fontWeight: 800, margin: 0,
              color: "var(--text-primary)", fontFamily: "'Syne', sans-serif",
              lineHeight: 1.2,
            }}>
              {pageTitle}
            </h1>
            <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>{pageSub}</p>
          </div>
        </div>
      )}

      {/* ── Mobile brand ── */}
      {isMobile && (
        <div style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: 8 }}>
          <Brain size={16} style={{ color: "var(--accent)" }} />
          <span style={{ fontSize: 15, fontWeight: 800, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif" }}>
            TalentMatch
          </span>
        </div>
      )}

      {/* ── Spacer ── */}
      {!isMobile && <div style={{ flex: 1 }} />}

      {/* ── Right controls ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>

        {/* Search */}
        {!isMobile && <SearchBar />}

        {/* AI badge */}
        {!isMobile && (
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            padding: "5px 11px", borderRadius: 99,
            background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.22)",
            color: "var(--accent)", fontSize: 11, fontWeight: 700,
          }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e" }} />
            <Sparkles size={10} /> AI Ready
          </div>
        )}

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to light" : "Switch to dark"}
          style={{
            width: 36, height: 36, borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-bg)", border: "1px solid var(--border)",
            cursor: "pointer", transition: "all 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.background = "var(--card-hover)"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--card-bg)"; }}
        >
          {theme === "dark"
            ? <Sun size={15} style={{ color: "#f59e0b" }} />
            : <Moon size={15} style={{ color: "#6366f1" }} />
          }
        </button>

        {/* Notifications */}
        <div ref={notifRef} style={{ position: "relative" }}>
          <button
            onClick={() => { setShowNotifs(v => !v); setShowUser(false); }}
            style={{
              width: 36, height: 36, borderRadius: 10, position: "relative",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: showNotifs ? "var(--card-hover)" : "var(--card-bg)",
              border: `1px solid ${showNotifs ? "var(--accent)" : "var(--border)"}`,
              cursor: "pointer", transition: "all 0.2s",
              color: showNotifs ? "var(--accent)" : "var(--text-secondary)",
            }}
          >
            <Bell size={15} />
            {unread > 0 && (
              <span style={{
                position: "absolute", top: -3, right: -3,
                minWidth: 16, height: 16, borderRadius: 99,
                background: "var(--accent)", color: "#fff",
                fontSize: 9, fontWeight: 700, padding: "0 3px",
                display: "flex", alignItems: "center", justifyContent: "center",
                border: "2px solid var(--navbar-bg)",
                animation: "badgePop 0.3s cubic-bezier(0.4,0,0.2,1)",
              }}>{unread}</span>
            )}
          </button>
          {showNotifs && <NotifPanel onClose={() => setShowNotifs(false)} />}
        </div>

        {/* Separator */}
        <div style={{ width: 1, height: 22, background: "var(--border)", margin: "0 2px" }} />

        {/* User */}
        <div ref={userRef} style={{ position: "relative" }}>
          <button
            onClick={() => { setShowUser(v => !v); setShowNotifs(false); }}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "5px 10px", borderRadius: 10,
              background: showUser ? "var(--card-hover)" : "transparent",
              border: `1px solid ${showUser ? "var(--border)" : "transparent"}`,
              cursor: "pointer", transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "var(--card-hover)"; e.currentTarget.style.borderColor = "var(--border)"; }}
            onMouseLeave={e => { if (!showUser) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "transparent"; } }}
          >
            <div style={{
              width: 30, height: 30, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--accent-gradient)", color: "#fff",
              fontSize: 11, fontWeight: 700, fontFamily: "'Syne', sans-serif",
              boxShadow: "0 2px 10px var(--accent-glow)",
            }}>HR</div>
            {!isMobile && (
              <>
                <div style={{ textAlign: "left", lineHeight: 1 }}>
                  <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>HR Admin</p>
                  <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "1px 0 0" }}>Administrator</p>
                </div>
                <ChevronDown
                  size={12}
                  style={{
                    color: "var(--text-muted)",
                    transform: showUser ? "rotate(180deg)" : "none",
                    transition: "transform 0.2s",
                  }}
                />
              </>
            )}
          </button>
          {showUser && <UserMenu onClose={() => setShowUser(false)} />}
        </div>
      </div>

      <style>{`
        @keyframes panelIn {
          from { opacity: 0; transform: translateY(-10px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes notifIn {
          from { opacity: 0; transform: translateX(8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes badgePop {
          0%   { transform: scale(0); }
          70%  { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
      `}</style>
    </header>
  );
}