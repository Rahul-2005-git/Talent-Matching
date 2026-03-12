import { useState } from "react";
import {
  X, Plus, Briefcase, AlignLeft, Code2, GraduationCap,
  Award, Sliders, Users, ChevronRight, Check, AlertCircle,
} from "lucide-react";

const DEFAULT_WEIGHTS = { skill: 40, experience: 20, project: 20, education: 10, certification: 10 };
const WEIGHT_COLORS   = { skill: "#6366f1", experience: "#06b6d4", project: "#10b981", education: "#f59e0b", certification: "#ec4899" };

const SKILL_SUGGESTIONS = [
  "React","Python","Java","Node.js","SQL","Machine Learning","AWS","Docker",
  "Kubernetes","JavaScript","TypeScript","Spring Boot","FastAPI","PostgreSQL","Redis",
];
const EDU_SUGGESTIONS  = ["B.Tech","M.Tech","MCA","B.Sc","MBA","PhD"];
const CERT_SUGGESTIONS = ["AWS Certified","Google Cloud","Azure","PMP","Scrum Master","CFA"];

/* ─── Section Header ─────────────────────────────────────────────────────────── */
function SectionHeader({ icon: Icon, title, color, subtitle }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 16 }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: color + "1a", border: `1px solid ${color}30`,
        marginTop: 1,
      }}>
        <Icon size={15} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
          {title}
        </p>
        {subtitle && (
          <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "2px 0 0" }}>{subtitle}</p>
        )}
      </div>
    </div>
  );
}

/* ─── Tag Input ──────────────────────────────────────────────────────────────── */
function TagInput({ label, icon: Icon, iconColor, field, values, suggestions, onAdd, onRemove, badgeClass, placeholder }) {
  const [val, setVal] = useState("");
  const [focused, setFocused] = useState(false);
  const filtered = val.length > 0
    ? suggestions.filter(s => s.toLowerCase().includes(val.toLowerCase()) && !values.includes(s))
    : suggestions.filter(s => !values.includes(s)).slice(0, 6);

  const add = (v = val) => { const t = v.trim(); if (t) { onAdd(field, t); setVal(""); } };

  return (
    <div>
      <SectionHeader icon={Icon} title={label} color={iconColor} subtitle={`${values.length} added`} />

      {/* Existing tags */}
      {values.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
          {values.map(s => (
            <span key={s} className={`skill-badge ${badgeClass}`} style={{
              display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12,
              padding: "4px 10px",
            }}>
              {s}
              <button type="button" onClick={() => onRemove(field, s)} style={{
                background: "none", border: "none", cursor: "pointer",
                color: "inherit", padding: 0, display: "flex", opacity: 0.7,
              }}>
                <X size={10} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Input row */}
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={val}
            onChange={e => setVal(e.target.value)}
            onKeyDown={e => e.key === "Enter" && (e.preventDefault(), add())}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 150)}
            placeholder={placeholder}
            style={{
              flex: 1, padding: "9px 12px", borderRadius: 10,
              background: "var(--card-hover)", border: `1px solid ${focused ? iconColor : "var(--border)"}`,
              color: "var(--text-primary)", fontSize: 13,
              fontFamily: "'DM Sans', sans-serif", outline: "none",
              transition: "border-color 0.2s",
              boxShadow: focused ? `0 0 0 3px ${iconColor}14` : "none",
            }}
          />
          <button type="button" onClick={() => add()} style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: iconColor + "18", border: `1px solid ${iconColor}30`,
            color: iconColor, cursor: "pointer", transition: "all 0.15s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = iconColor + "30"}
            onMouseLeave={e => e.currentTarget.style.background = iconColor + "18"}
          >
            <Plus size={15} />
          </button>
        </div>

        {/* Suggestions dropdown */}
        {focused && filtered.length > 0 && (
          <div style={{
            position: "absolute", top: "calc(100% + 6px)", left: 0, right: 46,
            background: "var(--card-bg)", border: "1px solid var(--glass-border)",
            borderRadius: 12, overflow: "hidden", zIndex: 20,
            backdropFilter: "blur(20px)", boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
            animation: "dropDown 0.15s ease",
          }}>
            {filtered.map(s => (
              <button
                key={s} type="button"
                onMouseDown={() => { onAdd(field, s); setVal(""); }}
                style={{
                  width: "100%", padding: "8px 12px", background: "none",
                  border: "none", textAlign: "left", fontSize: 12,
                  color: "var(--text-secondary)", cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 8,
                  fontFamily: "'DM Sans', sans-serif",
                }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
                onMouseLeave={e => e.currentTarget.style.background = "none"}
              >
                <ChevronRight size={10} style={{ color: iconColor, opacity: 0.7 }} /> {s}
              </button>
            ))}
          </div>
        )}
      </div>
      <style>{`@keyframes dropDown { from { opacity:0; transform:translateY(-5px); } to { opacity:1; transform:none; } }`}</style>
    </div>
  );
}

/* ─── Weight Gauge ───────────────────────────────────────────────────────────── */
function WeightSlider({ wkey, val, onChange }) {
  const color = WEIGHT_COLORS[wkey];
  return (
    <div style={{ padding: "10px 14px", borderRadius: 12, background: "var(--card-hover)", border: "1px solid var(--border)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}` }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", textTransform: "capitalize" }}>
            {wkey}
          </span>
        </div>
        <span style={{ fontSize: 14, fontWeight: 800, color, fontFamily: "'Syne', sans-serif" }}>{val}%</span>
      </div>
      {/* Track */}
      <div style={{ position: "relative", height: 6, background: "var(--border)", borderRadius: 99 }}>
        <div style={{
          position: "absolute", left: 0, top: 0, height: "100%",
          width: `${val}%`, borderRadius: 99, background: color,
          boxShadow: `0 0 8px ${color}55`,
          transition: "width 0.2s ease",
        }} />
        <input
          type="range" min={0} max={100} value={val}
          onChange={e => onChange(wkey, Number(e.target.value))}
          style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
            opacity: 0, cursor: "pointer", margin: 0,
          }}
        />
      </div>
    </div>
  );
}

/* ─── RoleForm ───────────────────────────────────────────────────────────────── */
export default function RoleForm({ initialData, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState({
    title:                    initialData?.title || "",
    description:              initialData?.description || "",
    required_skills:          initialData?.required_skills || [],
    experience_min:           initialData?.experience_min ?? 0,
    experience_max:           initialData?.experience_max ?? 5,
    required_education:       initialData?.required_education || [],
    preferred_certifications: initialData?.preferred_certifications || [],
    openings:                 initialData?.openings ?? 1,
    weights:                  initialData?.weights || { ...DEFAULT_WEIGHTS },
  });

  const totalWeight   = Object.values(form.weights).reduce((a, b) => a + b, 0);
  const weightValid   = totalWeight === 100;
  const formValid     = form.title.trim() && form.required_skills.length > 0 && weightValid;

  const addTag    = (field, value) => {
    setForm(p => ({ ...p, [field]: p[field].includes(value) ? p[field] : [...p[field], value] }));
  };
  const removeTag = (field, value) => {
    setForm(p => ({ ...p, [field]: p[field].filter(v => v !== value) }));
  };
  const handleWeight = (key, val) => {
    setForm(p => ({ ...p, weights: { ...p.weights, [key]: val } }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formValid) return;
    onSubmit(form);
  };

  /* Weight pie donut SVG */
  const pieParts = (() => {
    let offset = 0;
    return Object.entries(form.weights).map(([k, v]) => {
      const pct = v / 100;
      const part = { key: k, color: WEIGHT_COLORS[k], offset, pct };
      offset += pct;
      return part;
    });
  })();

  const r = 32, c = 36, circ = 2 * Math.PI * r;

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* ── Basic Info ── */}
      <div style={{
        padding: "22px", borderRadius: 16,
        background: "var(--card-hover)", border: "1px solid var(--border)",
      }}>
        <SectionHeader icon={Briefcase} title="Basic Information" color="#6366f1" />
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {/* Title */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>
              Role Title *
            </label>
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Senior Frontend Developer"
              required
              style={{
                width: "100%", padding: "10px 12px", borderRadius: 10, boxSizing: "border-box",
                background: "var(--card-bg)", border: `1px solid ${form.title ? "var(--accent)" : "var(--border)"}`,
                color: "var(--text-primary)", fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                outline: "none", transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = "var(--accent)"}
              onBlur={e => e.target.style.borderColor = form.title ? "var(--accent)" : "var(--border)"}
            />
          </div>

          {/* Description */}
          <div>
            <SectionHeader icon={AlignLeft} title="Description" color="#8b5cf6" subtitle="Optional — shown in role cards" />
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description of the role and responsibilities…"
              rows={2}
              style={{
                width: "100%", padding: "10px 12px", borderRadius: 10, resize: "vertical", boxSizing: "border-box",
                background: "var(--card-bg)", border: "1px solid var(--border)",
                color: "var(--text-primary)", fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                outline: "none", lineHeight: 1.6,
              }}
              onFocus={e => e.target.style.borderColor = "var(--accent)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </div>

          {/* Openings + Experience */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {[
              { label: "Openings",        field: "openings",       min: 1,  max: 50,  color: "#10b981" },
              { label: "Min Exp (yrs)",   field: "experience_min", min: 0,  max: 20,  color: "#06b6d4" },
              { label: "Max Exp (yrs)",   field: "experience_max", min: 0,  max: 30,  color: "#f59e0b" },
            ].map(({ label, field, min, max, color }) => (
              <div key={field}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>
                  {label}
                </label>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button type="button" onClick={() => setForm(p => ({ ...p, [field]: Math.max(min, p[field] - 1) }))} style={{
                    width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "var(--card-bg)", border: "1px solid var(--border)",
                    color: "var(--text-muted)", cursor: "pointer", fontSize: 16,
                  }}>−</button>
                  <div style={{
                    flex: 1, textAlign: "center", fontSize: 16, fontWeight: 800,
                    color, fontFamily: "'Syne', sans-serif",
                  }}>
                    {form[field]}
                  </div>
                  <button type="button" onClick={() => setForm(p => ({ ...p, [field]: Math.min(max, p[field] + 1) }))} style={{
                    width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: "var(--card-bg)", border: "1px solid var(--border)",
                    color: "var(--text-muted)", cursor: "pointer", fontSize: 16,
                  }}>+</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Tags ── */}
      <div style={{
        padding: "22px", borderRadius: 16,
        background: "var(--card-hover)", border: "1px solid var(--border)",
        display: "flex", flexDirection: "column", gap: 22,
      }}>
        <TagInput
          label="Required Skills *" icon={Code2} iconColor="#6366f1"
          field="required_skills" values={form.required_skills}
          suggestions={SKILL_SUGGESTIONS} onAdd={addTag} onRemove={removeTag}
          badgeClass="skill-blue" placeholder="Type skill and press Enter or pick below…"
        />
        <div style={{ height: 1, background: "var(--border)" }} />
        <TagInput
          label="Required Education" icon={GraduationCap} iconColor="#10b981"
          field="required_education" values={form.required_education}
          suggestions={EDU_SUGGESTIONS} onAdd={addTag} onRemove={removeTag}
          badgeClass="skill-green" placeholder="e.g. B.Tech, M.Tech…"
        />
        <div style={{ height: 1, background: "var(--border)" }} />
        <TagInput
          label="Preferred Certifications" icon={Award} iconColor="#f59e0b"
          field="preferred_certifications" values={form.preferred_certifications}
          suggestions={CERT_SUGGESTIONS} onAdd={addTag} onRemove={removeTag}
          badgeClass="skill-orange" placeholder="e.g. AWS Certified Developer…"
        />
      </div>

      {/* ── Weights ── */}
      <div style={{ padding: "22px", borderRadius: 16, background: "var(--card-hover)", border: "1px solid var(--border)" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, gap: 16 }}>
          <SectionHeader icon={Sliders} title="Matching Weights" color="#8b5cf6" subtitle="Controls how each factor is scored — must total 100%" />

          {/* Donut total gauge */}
          <div style={{ textAlign: "center", flexShrink: 0 }}>
            <svg width={72} height={72} viewBox={`0 0 ${c * 2} ${c * 2}`}>
              {pieParts.map(({ key, color, offset, pct }) => (
                <circle
                  key={key}
                  cx={c} cy={c} r={r}
                  fill="none" stroke={color} strokeWidth={7}
                  strokeDasharray={`${pct * circ} ${circ}`}
                  strokeDashoffset={-offset * circ}
                  strokeLinecap="butt"
                  style={{ transition: "stroke-dasharray 0.3s ease" }}
                  transform={`rotate(-90 ${c} ${c})`}
                />
              ))}
              <text x={c} y={c + 1} textAnchor="middle" dominantBaseline="middle"
                style={{ fontSize: 12, fontWeight: 900, fill: weightValid ? "#22c55e" : "#ef4444", fontFamily: "Syne, sans-serif" }}>
                {totalWeight}
              </text>
            </svg>
            <p style={{ fontSize: 10, color: weightValid ? "#22c55e" : "#ef4444", margin: 0, fontWeight: 600 }}>
              {weightValid ? "✓ Valid" : "≠ 100"}
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 }}>
          {Object.entries(form.weights).map(([k, v]) => (
            <WeightSlider key={k} wkey={k} val={v} onChange={handleWeight} />
          ))}
        </div>

        {!weightValid && (
          <div style={{
            display: "flex", alignItems: "center", gap: 7, marginTop: 12,
            padding: "8px 12px", borderRadius: 10,
            background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
          }}>
            <AlertCircle size={13} style={{ color: "#ef4444" }} />
            <span style={{ fontSize: 12, color: "#ef4444" }}>
              Weights total {totalWeight}% — adjust sliders to reach exactly 100%
            </span>
          </div>
        )}
      </div>

      {/* ── Actions ── */}
      <div style={{ display: "flex", gap: 10 }}>
        <button
          type="submit"
          disabled={loading || !formValid}
          style={{
            flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            padding: "13px", borderRadius: 12,
            background: formValid ? "var(--accent-gradient)" : "var(--border)",
            border: "none", color: formValid ? "#fff" : "var(--text-muted)",
            fontSize: 14, fontWeight: 700, cursor: formValid ? "pointer" : "not-allowed",
            fontFamily: "'Syne', sans-serif",
            opacity: loading ? 0.7 : 1,
            boxShadow: formValid ? "0 4px 16px var(--accent-glow)" : "none",
            transition: "all 0.2s",
          }}
        >
          {loading
            ? <><div style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} /> Saving…</>
            : <><Check size={15} /> {initialData ? "Update Role" : "Create Role"}</>
          }
        </button>

        {onCancel && (
          <button
            type="button" onClick={onCancel}
            style={{
              flex: 1, padding: "13px", borderRadius: 12,
              background: "var(--card-hover)", border: "1px solid var(--border)",
              color: "var(--text-secondary)", fontSize: 14, fontWeight: 600, cursor: "pointer",
              fontFamily: "'Syne', sans-serif", transition: "all 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)"}
            onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
          >
            Cancel
          </button>
        )}
      </div>
      <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
    </form>
  );
}