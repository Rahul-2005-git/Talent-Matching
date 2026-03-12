import { useState } from "react";
import {
  User, Bell, Palette, Key, Shield,
  Check, ChevronRight, Moon, Sun, Monitor,
  Save, Upload, Eye, EyeOff,
} from "lucide-react";
import { useTheme } from "../App";

/* ─── Section Card ───────────────────────────────────────────────────────────── */
function Section({ title, desc, icon: Icon, color, children }) {
  return (
    <div style={{
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      borderRadius: 18, overflow: "hidden", backdropFilter: "blur(14px)",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        padding: "18px 22px", borderBottom: "1px solid var(--border)",
        background: "var(--card-hover)",
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 11,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: color + "18", border: `1px solid ${color}25`,
        }}>
          <Icon size={17} style={{ color }} />
        </div>
        <div>
          <p style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>{title}</p>
          <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>{desc}</p>
        </div>
      </div>
      <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: 18 }}>
        {children}
      </div>
    </div>
  );
}

/* ─── Field ──────────────────────────────────────────────────────────────────── */
function Field({ label, hint, children }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 700, color: "var(--text-secondary)", fontFamily: "'Syne', sans-serif" }}>
        {label}
      </label>
      {children}
      {hint && <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>{hint}</p>}
    </div>
  );
}

/* ─── Input ──────────────────────────────────────────────────────────────────── */
function Input({ value, onChange, placeholder, type = "text", disabled }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      type={type} value={value} onChange={onChange}
      placeholder={placeholder} disabled={disabled}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={{
        padding: "9px 12px", borderRadius: 10,
        background: disabled ? "var(--border)" : "var(--card-hover)",
        border: `1px solid ${focused ? "var(--accent)" : "var(--border)"}`,
        color: "var(--text-primary)", fontSize: 13,
        fontFamily: "'DM Sans', sans-serif", outline: "none",
        transition: "border-color 0.2s",
        boxShadow: focused ? "0 0 0 3px var(--accent-glow)" : "none",
        cursor: disabled ? "not-allowed" : "text",
        opacity: disabled ? 0.6 : 1,
      }}
    />
  );
}

/* ─── Toggle ─────────────────────────────────────────────────────────────────── */
function Toggle({ value, onChange, label }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 14px", borderRadius: 12,
      background: "var(--card-hover)", border: "1px solid var(--border)",
    }}>
      <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{label}</span>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 44, height: 24, borderRadius: 99, border: "none", cursor: "pointer",
          background: value ? "var(--accent-gradient)" : "var(--border)",
          position: "relative", transition: "background 0.25s",
          flexShrink: 0,
          boxShadow: value ? "0 2px 8px var(--accent-glow)" : "none",
        }}
      >
        <div style={{
          position: "absolute", top: 3, left: value ? 23 : 3,
          width: 18, height: 18, borderRadius: "50%",
          background: "#fff", transition: "left 0.25s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
        }} />
      </button>
    </div>
  );
}

/* ─── Settings Page ──────────────────────────────────────────────────────────── */
export default function Settings() {
  const { theme, toggleTheme } = useTheme();

  const [profile, setProfile] = useState({ name: "HR Admin", email: "hr@talentmatch.ai", company: "TalentMatch Inc.", role: "Administrator" });
  const [notifSettings, setNotifs] = useState({ matchComplete: true, newCandidate: false, roleUpdated: true, weeklyDigest: true });
  const [apiKey, setApiKey] = useState("sk-tm-••••••••••••••••••••••••••••••");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 720, margin: "0 auto" }}>

      {/* Header */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--accent)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
          Configuration
        </p>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--text-primary)", margin: "4px 0 0", fontFamily: "'Syne', sans-serif" }}>
          Settings
        </h1>
        <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 0" }}>
          Manage your profile, appearance, and workspace preferences
        </p>
      </div>

      {/* ── Profile ── */}
      <Section title="Profile" desc="Your personal information" icon={User} color="#6366f1">
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "4px 0 12px" }}>
          <div style={{
            width: 64, height: 64, borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--accent-gradient)", color: "#fff",
            fontSize: 22, fontWeight: 800, fontFamily: "'Syne', sans-serif",
            boxShadow: "0 4px 20px var(--accent-glow)", flexShrink: 0,
          }}>HR</div>
          <div>
            <p style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>{profile.name}</p>
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "2px 0 6px" }}>{profile.email}</p>
            <button style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              padding: "5px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600,
              background: "var(--card-bg)", border: "1px solid var(--border)",
              color: "var(--text-secondary)", cursor: "pointer",
            }}>
              <Upload size={11} /> Change avatar
            </button>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <Field label="Display Name">
            <Input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
          </Field>
          <Field label="Email">
            <Input value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} type="email" />
          </Field>
          <Field label="Company">
            <Input value={profile.company} onChange={e => setProfile(p => ({ ...p, company: e.target.value }))} />
          </Field>
          <Field label="Role" hint="Read-only">
            <Input value={profile.role} disabled />
          </Field>
        </div>
      </Section>

      {/* ── Appearance ── */}
      <Section title="Appearance" desc="Theme and display preferences" icon={Palette} color="#8b5cf6">
        <Field label="Color Theme">
          <div style={{ display: "flex", gap: 10 }}>
            {[
              { key: "dark",  icon: Moon,    label: "Dark",   color: "#1e1e2e" },
              { key: "light", icon: Sun,     label: "Light",  color: "#f8faff" },
            ].map(({ key, icon: Icon, label, color }) => (
              <button
                key={key}
                onClick={() => { if (theme !== key) toggleTheme(); }}
                style={{
                  flex: 1, padding: "12px", borderRadius: 12, cursor: "pointer",
                  background: theme === key ? "rgba(99,102,241,0.12)" : "var(--card-hover)",
                  border: `2px solid ${theme === key ? "var(--accent)" : "var(--border)"}`,
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                  transition: "all 0.2s",
                  boxShadow: theme === key ? "0 4px 16px var(--accent-glow)" : "none",
                }}
              >
                <div style={{
                  width: 40, height: 26, borderRadius: 7,
                  background: color, border: "1px solid var(--border)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon size={13} style={{ color: key === "dark" ? "#a5b4fc" : "#6366f1" }} />
                </div>
                <span style={{ fontSize: 12, fontWeight: theme === key ? 700 : 500, color: theme === key ? "var(--accent)" : "var(--text-muted)" }}>
                  {label}
                </span>
                {theme === key && <Check size={12} style={{ color: "var(--accent)" }} />}
              </button>
            ))}
          </div>
        </Field>
      </Section>

      {/* ── Notifications ── */}
      <Section title="Notifications" desc="Choose what you want to be notified about" icon={Bell} color="#10b981">
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {[
            { key: "matchComplete", label: "Matching run completed" },
            { key: "newCandidate",  label: "New candidate uploaded" },
            { key: "roleUpdated",   label: "Job role requirements changed" },
            { key: "weeklyDigest",  label: "Weekly pipeline digest email" },
          ].map(({ key, label }) => (
            <Toggle
              key={key} label={label}
              value={notifSettings[key]}
              onChange={v => setNotifs(n => ({ ...n, [key]: v }))}
            />
          ))}
        </div>
      </Section>

      {/* ── API ── */}
      <Section title="API Access" desc="Manage your API credentials" icon={Key} color="#f59e0b">
        <Field label="API Key" hint="Keep this secret. Regenerate if compromised.">
          <div style={{ display: "flex", gap: 8 }}>
            <Input
              value={showKey ? "sk-tm-1234567890abcdef1234567890abcdef" : apiKey}
              onChange={() => {}}
              disabled={!showKey}
              type={showKey ? "text" : "password"}
            />
            <button
              onClick={() => setShowKey(v => !v)}
              style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "var(--card-hover)", border: "1px solid var(--border)",
                color: "var(--text-muted)", cursor: "pointer",
              }}
            >
              {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </Field>
        <div style={{ padding: "12px 14px", borderRadius: 12, background: "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.2)" }}>
          <p style={{ fontSize: 12, color: "#f59e0b", margin: 0, lineHeight: 1.6 }}>
            🔐 Your API key is stored encrypted. Never share it in public repositories or client-side code.
          </p>
        </div>
      </Section>

      {/* ── Save button ── */}
      <div style={{ display: "flex", justifyContent: "flex-end", paddingBottom: 20 }}>
        <button
          onClick={handleSave}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "12px 28px", borderRadius: 12,
            background: saved ? "rgba(34,197,94,0.15)" : "var(--accent-gradient)",
            border: `1px solid ${saved ? "rgba(34,197,94,0.3)" : "transparent"}`,
            color: saved ? "#22c55e" : "#fff",
            fontSize: 14, fontWeight: 700, cursor: "pointer",
            fontFamily: "'Syne', sans-serif",
            transition: "all 0.3s",
            boxShadow: saved ? "none" : "0 4px 16px var(--accent-glow)",
          }}
        >
          {saved ? <><Check size={15} /> Saved!</> : <><Save size={15} /> Save Changes</>}
        </button>
      </div>
    </div>
  );
}