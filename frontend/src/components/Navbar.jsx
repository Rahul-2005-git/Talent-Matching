import {
  Bell, Search, Moon, Sun, X, ChevronDown,
  Settings, LogOut, User, Sparkles, Check, Menu,
} from "lucide-react";
import { useTheme, useLayout } from "../App";
import { useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

const ROUTE_TITLES = {
  "/":           { label: "Dashboard",    sub: "Your pipeline at a glance" },
  "/candidates": { label: "Candidates",   sub: "Browse & manage talent" },
  "/roles":      { label: "Job Roles",    sub: "Active openings" },
  "/matching":   { label: "Run Matching", sub: "AI-powered match engine" },
  "/settings":   { label: "Settings",     sub: "Configure your workspace" },
  "/help":       { label: "Help & Docs",  sub: "Guides & resources" },
};

const NOTIFS = [
  { id: 1, title: "New match found",    desc: "3 candidates matched for Senior React Dev", time: "2m ago",  read: false, color: "#6366f1" },
  { id: 2, title: "Run completed",      desc: "Matching run for Product Manager finished",  time: "18m ago", read: false, color: "#10b981" },
  { id: 3, title: "Candidate added",    desc: "Priya Sharma uploaded her profile",          time: "1h ago",  read: true,  color: "#8b5cf6" },
  { id: 4, title: "Role updated",       desc: "Frontend Engineer role requirements changed", time: "3h ago",  read: true,  color: "#f59e0b" },
];

function useOutsideClick(ref, fn) {
  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) fn(); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, fn]);
}

/* ─── Search ─────────────────────────────────────────────────────────────────── */
function SearchBar() {
  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState("");
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "8px 12px", borderRadius: 12,
      background: focused ? "var(--card-hover)" : "var(--card-bg)",
      border: `1px solid ${focused ? "var(--accent)" : "var(--border)"}`,
      boxShadow: focused ? "0 0 0 3px var(--accent-glow)" : "none",
      width: focused ? 260 : 180,
      transition: "all 0.25s ease",
    }}>
      <Search size={13} style={{ color: focused ? "var(--accent)" : "var(--text-muted)", flexShrink: 0, transition: "color 0.2s" }} />
      <input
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
      {query && (
        <button onClick={() => setQuery("")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0 }}>
          <X size={11} />
        </button>
      )}
      {!focused && !query && (
        <span style={{
          fontSize: 10, padding: "1px 5px", borderRadius: 5,
          background: "var(--border)", color: "var(--text-muted)",
          fontFamily: "monospace", flexShrink: 0,
        }}>⌘K</span>
      )}
    </div>
  );
}

/* ─── Notification Panel ─────────────────────────────────────────────────────── */
function NotifPanel({ onClose }) {
  const [notifs, setNotifs] = useState(NOTIFS);
  const unread = notifs.filter(n => !n.read).length;
  const markAll = () => setNotifs(n => n.map(x => ({ ...x, read: true })));
  const markOne = (id) => setNotifs(n => n.map(x => x.id === id ? { ...x, read: true } : x));

  return (
    <div style={{
      position: "absolute", top: "calc(100% + 8px)", right: 0,
      width: 320, borderRadius: 16, overflow: "hidden", zIndex: 60,
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
      boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
      animation: "dropDown 0.2s ease",
    }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "12px 16px", borderBottom: "1px solid var(--border)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif" }}>
            Notifications
          </span>
          {unread > 0 && (
            <span style={{
              fontSize: 10, fontWeight: 700, padding: "1px 6px",
              borderRadius: 99, background: "var(--accent)", color: "#fff",
            }}>{unread}</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {unread > 0 && (
            <button onClick={markAll} style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--accent)", padding: "2px 6px", borderRadius: 6,
              fontSize: 11, display: "flex", alignItems: "center", gap: 3,
            }}>
              <Check size={11} /> All read
            </button>
          )}
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "var(--text-muted)", padding: 2,
          }}>
            <X size={14} />
          </button>
        </div>
      </div>

      <div style={{ maxHeight: 280, overflowY: "auto" }}>
        {notifs.map(n => (
          <button
            key={n.id}
            onClick={() => markOne(n.id)}
            style={{
              width: "100%", display: "flex", alignItems: "flex-start", gap: 12,
              padding: "12px 16px", background: "none", border: "none",
              borderBottom: "1px solid var(--border-subtle)",
              cursor: "pointer", textAlign: "left", transition: "background 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          >
            <div style={{
              width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: n.color + "22", marginTop: 1,
            }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: n.color }} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)" }}>{n.title}</span>
                {!n.read && <div style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)", flexShrink: 0 }} />}
              </div>
              <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "2px 0 0", lineHeight: 1.4 }}>{n.desc}</p>
              <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "3px 0 0", opacity: 0.55 }}>{n.time}</p>
            </div>
          </button>
        ))}
      </div>
      <div style={{ padding: "10px 16px", textAlign: "center" }}>
        <button style={{ fontSize: 12, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", fontWeight: 500 }}>
          View all notifications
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
      width: 200, borderRadius: 16, overflow: "hidden", zIndex: 60,
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
      boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
      animation: "dropDown 0.2s ease",
    }}>
      <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>HR Admin</p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "2px 0 0" }}>hr@talentmatch.ai</p>
      </div>
      <div style={{ padding: "6px 0" }}>
        {[{ icon: User, label: "My Profile" }, { icon: Settings, label: "Settings" }].map(({ icon: Icon, label }) => (
          <button
            key={label}
            onClick={onClose}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: "9px 16px", background: "none", border: "none",
              color: "var(--text-secondary)", fontSize: 13, cursor: "pointer",
              textAlign: "left", transition: "background 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
            onMouseLeave={e => e.currentTarget.style.background = "none"}
          >
            <Icon size={14} style={{ color: "var(--text-muted)" }} />
            {label}
          </button>
        ))}
      </div>
      <div style={{ borderTop: "1px solid var(--border)", padding: "6px 0" }}>
        <button
          onClick={onClose}
          style={{
            width: "100%", display: "flex", alignItems: "center", gap: 10,
            padding: "9px 16px", background: "none", border: "none",
            color: "#ef4444", fontSize: 13, cursor: "pointer", textAlign: "left",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
          onMouseLeave={e => e.currentTarget.style.background = "none"}
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </div>
  );
}

/* ─── Navbar ─────────────────────────────────────────────────────────────────── */
export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { isMobile, setSidebarOpen } = useLayout();
  const location = useLocation();

  const [showNotifs, setShowNotifs] = useState(false);
  const [showUser, setShowUser] = useState(false);

  const unread = NOTIFS.filter(n => !n.read).length;
  const notifRef = useRef(null);
  const userRef = useRef(null);

  useOutsideClick(notifRef, () => setShowNotifs(false));
  useOutsideClick(userRef, () => setShowUser(false));

  const routeInfo = Object.entries(ROUTE_TITLES).find(([path]) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path)
  );
  const { label: pageTitle = "Page", sub: pageSub = "" } = routeInfo?.[1] ?? {};

  return (
    <header style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "0 20px", height: 60, flexShrink: 0,
      background: "var(--navbar-bg)",
      borderBottom: "1px solid var(--border)",
      backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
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
          }}
        >
          <Menu size={18} />
        </button>
      )}

      {/* ── Page title (desktop) ── */}
      {!isMobile && (
        <div style={{ minWidth: 0 }}>
          <h1 style={{
            fontSize: 16, fontWeight: 700, margin: 0,
            color: "var(--text-primary)", fontFamily: "'Syne', sans-serif",
            lineHeight: 1.2, whiteSpace: "nowrap",
          }}>
            {pageTitle}
          </h1>
          <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>
            {pageSub}
          </p>
        </div>
      )}

      {/* ── Mobile: brand logo center ── */}
      {isMobile && (
        <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
          <span style={{
            fontSize: 15, fontWeight: 700, color: "var(--text-primary)",
            fontFamily: "'Syne', sans-serif",
          }}>TalentMatch</span>
        </div>
      )}

      {/* ── Spacer ── */}
      {!isMobile && <div style={{ flex: 1 }} />}

      {/* ── Right controls ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>

        {/* Search (desktop only) */}
        {!isMobile && <SearchBar />}

        {/* AI badge (desktop) */}
        {!isMobile && (
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            padding: "5px 10px", borderRadius: 99,
            background: "rgba(99,102,241,0.1)",
            border: "1px solid rgba(99,102,241,0.2)",
            color: "var(--accent)", fontSize: 11, fontWeight: 600,
            marginRight: 2,
          }}>
            <Sparkles size={11} /> AI Ready
          </div>
        )}

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
          style={{
            width: 36, height: 36, borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-bg)", border: "1px solid var(--border)",
            cursor: "pointer", transition: "all 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
          onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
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
              color: "var(--text-secondary)",
            }}
          >
            <Bell size={15} />
            {unread > 0 && (
              <span style={{
                position: "absolute", top: -4, right: -4,
                minWidth: 16, height: 16, borderRadius: 99,
                background: "var(--accent)", color: "#fff",
                fontSize: 9, fontWeight: 700, padding: "0 3px",
                display: "flex", alignItems: "center", justifyContent: "center",
                border: "2px solid var(--navbar-bg)",
              }}>{unread}</span>
            )}
          </button>
          {showNotifs && <NotifPanel onClose={() => setShowNotifs(false)} />}
        </div>

        {/* Divider */}
        <div style={{ width: 1, height: 24, background: "var(--border)", margin: "0 2px" }} />

        {/* User */}
        <div ref={userRef} style={{ position: "relative" }}>
          <button
            onClick={() => { setShowUser(v => !v); setShowNotifs(false); }}
            style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "6px 10px", borderRadius: 10,
              background: showUser ? "var(--card-hover)" : "transparent",
              border: `1px solid ${showUser ? "var(--border)" : "transparent"}`,
              cursor: "pointer", transition: "all 0.2s",
            }}
          >
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--accent-gradient)", color: "#fff",
              fontSize: 11, fontWeight: 700, fontFamily: "'Syne', sans-serif",
              flexShrink: 0,
              boxShadow: "0 2px 8px var(--accent-glow)",
            }}>HR</div>
            {!isMobile && (
              <>
                <div style={{ textAlign: "left", lineHeight: 1 }}>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>HR Admin</p>
                  <p style={{ fontSize: 10, color: "var(--text-muted)", margin: 0 }}>Administrator</p>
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
        @keyframes dropDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </header>
  );
}