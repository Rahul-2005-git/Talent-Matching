import { useEffect, useState, useRef } from "react";
import {
  Plus, Pencil, Trash2, ChevronDown, ChevronUp,
  Briefcase, Users, BarChart2, Layers, X, RefreshCw,
  Code2, GraduationCap, Award, Search,
} from "lucide-react";
import toast from "react-hot-toast";
import RoleForm from "../components/RoleForm";
import { getRoles, createRole, updateRole, deleteRole } from "../services/api";

const WEIGHT_COLORS = {
  skill: "#6366f1", experience: "#06b6d4",
  project: "#10b981", education: "#f59e0b", certification: "#ec4899",
};

/* ─── Helpers ─────────────────────────────────────────────────────────────────── */
function expRange(min, max) {
  if (min === 0 && max === 0) return "Any";
  if (min === 0) return `Up to ${max}y`;
  if (max >= 30) return `${min}y+`;
  return `${min}–${max}y`;
}

/* ─── Skeleton ────────────────────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div style={{
      height: 86, borderRadius: 16,
      background: "var(--card-bg)", border: "1px solid var(--border)",
      animation: "shimmer 1.4s ease-in-out infinite",
    }} />
  );
}

/* ─── Stat Badge ──────────────────────────────────────────────────────────────── */
function StatBadge({ icon: Icon, value, label, color }) {
  return (
    <div style={{
      flex: "1 1 120px", padding: "12px 16px", borderRadius: 14,
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      backdropFilter: "blur(12px)",
      display: "flex", alignItems: "center", gap: 10,
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: color + "1a",
      }}>
        <Icon size={16} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 20, fontWeight: 900, color, margin: 0, fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>
          {value}
        </p>
        <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "2px 0 0" }}>{label}</p>
      </div>
    </div>
  );
}

/* ─── Weight Bar Strip ────────────────────────────────────────────────────────── */
function WeightStrip({ weights }) {
  if (!weights) return null;
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 100;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      {/* Stacked bar */}
      <div style={{ height: 5, borderRadius: 99, overflow: "hidden", display: "flex", gap: 1 }}>
        {Object.entries(weights).map(([k, v]) => (
          <div key={k} style={{
            height: "100%", width: `${(v / total) * 100}%`,
            background: WEIGHT_COLORS[k],
            transition: "width 0.5s ease",
          }} />
        ))}
      </div>
      {/* Legend */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px" }}>
        {Object.entries(weights).map(([k, v]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: WEIGHT_COLORS[k] }} />
            <span style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "capitalize" }}>{k} {v}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Role Card ───────────────────────────────────────────────────────────────── */
function RoleCard({ role, expanded, onToggle, onEdit, onDelete, index }) {
  const [hovered, setHovered] = useState(false);

  const initial = role.title.charAt(0).toUpperCase();
  const initColor = ["#6366f1","#8b5cf6","#06b6d4","#10b981","#f59e0b","#ec4899"][role.title.charCodeAt(0) % 6];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderRadius: 16, overflow: "hidden",
        background: "var(--card-bg)", backdropFilter: "blur(14px)",
        border: `1px solid ${hovered || expanded ? initColor + "44" : "var(--glass-border)"}`,
        boxShadow: hovered || expanded ? `0 8px 30px ${initColor}18` : "var(--shadow-card)",
        transition: "all 0.25s ease",
        animation: `cardIn 0.35s ease ${index * 50}ms both`,
      }}
    >
      {/* Header row */}
      <button
        onClick={onToggle}
        style={{
          width: "100%", display: "flex", alignItems: "center",
          justifyContent: "space-between", padding: "16px 20px",
          background: "none", border: "none", cursor: "pointer", gap: 12,
          textAlign: "left",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1, minWidth: 0 }}>
          {/* Avatar */}
          <div style={{
            width: 42, height: 42, borderRadius: 12, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 900, color: "#fff",
            background: `linear-gradient(135deg, ${initColor}, ${initColor}bb)`,
            boxShadow: `0 4px 14px ${initColor}44`,
            fontFamily: "'Syne', sans-serif",
          }}>
            {initial}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <p style={{ fontSize: 15, fontWeight: 800, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                {role.title}
              </p>
              {/* Meta pills */}
              <span style={{
                fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
                background: "#22c55e18", color: "#22c55e", border: "1px solid #22c55e30",
              }}>
                {role.openings} opening{role.openings !== 1 ? "s" : ""}
              </span>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
              <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3 }}>
                <Code2 size={10} /> {role.required_skills?.length || 0} skills
              </span>
              <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3 }}>
                <BarChart2 size={10} /> {expRange(role.experience_min, role.experience_max)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <button
            onClick={e => { e.stopPropagation(); onEdit(role); }}
            style={{
              width: 30, height: 30, borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--card-hover)", border: "1px solid var(--border)",
              color: "var(--text-muted)", cursor: "pointer", transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}
          >
            <Pencil size={12} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete(role.id); }}
            style={{
              width: 30, height: 30, borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.18)",
              color: "#ef4444", cursor: "pointer", transition: "all 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.18)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
          >
            <Trash2 size={12} />
          </button>
          <div style={{ color: "var(--text-muted)", marginLeft: 2 }}>
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </div>
        </div>
      </button>

      {/* Expanded detail */}
      {expanded && (
        <div style={{
          borderTop: "1px solid var(--border)",
          padding: "18px 20px",
          animation: "expandIn 0.22s ease",
          display: "flex", flexDirection: "column", gap: 16,
        }}>
          {role.description && (
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.65, margin: 0 }}>
              {role.description}
            </p>
          )}

          {/* Three tag groups */}
          {[
            { label: "Required Skills",         icon: Code2,          color: "#6366f1", items: role.required_skills,          badgeClass: "skill-blue"   },
            { label: "Education",               icon: GraduationCap,  color: "#10b981", items: role.required_education,        badgeClass: "skill-green"  },
            { label: "Preferred Certifications",icon: Award,          color: "#f59e0b", items: role.preferred_certifications,  badgeClass: "skill-orange" },
          ].filter(g => g.items?.length).map(g => (
            <div key={g.label}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <g.icon size={12} style={{ color: g.color }} />
                <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                  {g.label}
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {g.items.map(s => (
                  <span key={s} className={`skill-badge ${g.badgeClass}`} style={{ fontSize: 11 }}>{s}</span>
                ))}
              </div>
            </div>
          ))}

          {/* Weight visualization */}
          {role.weights && (
            <div>
              <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", margin: "0 0 8px", fontFamily: "'Syne', sans-serif" }}>
                Matching Weights
              </p>
              <WeightStrip weights={role.weights} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Roles Page ──────────────────────────────────────────────────────────────── */
export default function Roles() {
  const [roles, setRoles]         = useState([]);
  const [loading, setLoading]     = useState(true);
  const [showForm, setShowForm]   = useState(false);
  const [editingRole, setEditing] = useState(null);
  const [saving, setSaving]       = useState(false);
  const [expandedId, setExpanded] = useState(null);
  const [search, setSearch]       = useState("");
  const formRef                   = useRef(null);

  const fetchRoles = () => {
    setLoading(true);
    getRoles()
      .then(d => setRoles(d.roles || []))
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRoles(); }, []);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editingRole) {
        await updateRole(editingRole.id, formData);
        toast.success("Role updated!");
      } else {
        await createRole(formData);
        toast.success("Role created!");
      }
      setShowForm(false); setEditing(null);
      fetchRoles();
    } catch (err) { toast.error(err.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this role?")) return;
    try { await deleteRole(id); toast.success("Role deleted"); fetchRoles(); }
    catch (err) { toast.error(err.message); }
  };

  const handleEdit = (role) => {
    setEditing(role); setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const openCreate = () => {
    setEditing(null); setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const totalOpenings  = roles.reduce((a, r) => a + (r.openings || 0), 0);
  const totalSkills    = roles.reduce((a, r) => a + (r.required_skills?.length || 0), 0);
  const filtered = search
    ? roles.filter(r => r.title.toLowerCase().includes(search.toLowerCase()))
    : roles;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 900, margin: "0 auto" }}>

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--accent)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
            Hiring Config
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--text-primary)", margin: "4px 0 0", fontFamily: "'Syne', sans-serif" }}>
            Job Roles
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 0" }}>
            {roles.length} role{roles.length !== 1 ? "s" : ""} configured
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={fetchRoles} title="Refresh" style={{
            width: 36, height: 36, borderRadius: 10,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-bg)", border: "1px solid var(--border)",
            color: "var(--text-muted)", cursor: "pointer", transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--text-primary)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text-muted)"; }}
          >
            <RefreshCw size={15} />
          </button>

          <button
            onClick={showForm && !editingRole ? () => setShowForm(false) : openCreate}
            className="btn-primary"
            style={{ gap: 7, display: "flex", alignItems: "center" }}
          >
            {showForm && !editingRole ? <><X size={15} /> Cancel</> : <><Plus size={15} /> New Role</>}
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <StatBadge icon={Briefcase} value={roles.length}   label="Total Roles"     color="#6366f1" />
        <StatBadge icon={Users}     value={totalOpenings}  label="Total Openings"  color="#22c55e" />
        <StatBadge icon={Layers}    value={totalSkills}    label="Skills Tracked"  color="#06b6d4" />
      </div>

      {/* ── Form Panel ── */}
      {showForm && (
        <div
          ref={formRef}
          style={{
            borderRadius: 20, overflow: "hidden",
            background: "var(--card-bg)", border: "1px solid var(--glass-border)",
            backdropFilter: "blur(16px)",
            animation: "formSlide 0.3s ease",
          }}
        >
          {/* Form header */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "18px 24px", borderBottom: "1px solid var(--border)",
            background: "var(--card-hover)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 9,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(99,102,241,0.15)",
              }}>
                <Briefcase size={15} style={{ color: "var(--accent)" }} />
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                  {editingRole ? `Editing: ${editingRole.title}` : "Create New Role"}
                </p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>
                  {editingRole ? "Update role details and weights" : "Define skills, experience, and scoring weights"}
                </p>
              </div>
            </div>
            <button onClick={() => { setShowForm(false); setEditing(null); }} style={{
              width: 30, height: 30, borderRadius: 8,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--card-bg)", border: "1px solid var(--border)",
              color: "var(--text-muted)", cursor: "pointer", transition: "all 0.15s",
            }}>
              <X size={14} />
            </button>
          </div>

          <div style={{ padding: "24px" }}>
            <RoleForm
              initialData={editingRole}
              onSubmit={handleSubmit}
              onCancel={() => { setShowForm(false); setEditing(null); }}
              loading={saving}
            />
          </div>
        </div>
      )}

      {/* ── Search ── */}
      {roles.length > 0 && (
        <div style={{ position: "relative" }}>
          <Search size={14} style={{
            position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
            color: "var(--text-muted)", pointerEvents: "none",
          }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search roles…"
            style={{
              width: "100%", padding: "9px 12px 9px 34px", borderRadius: 10, boxSizing: "border-box",
              background: "var(--card-bg)", border: "1px solid var(--border)",
              color: "var(--text-primary)", fontSize: 13, fontFamily: "'DM Sans', sans-serif",
              outline: "none", transition: "border-color 0.2s",
            }}
            onFocus={e => e.target.style.borderColor = "var(--accent)"}
            onBlur={e => e.target.style.borderColor = "var(--border)"}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{
              position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0,
            }}><X size={13} /></button>
          )}
        </div>
      )}

      {/* ── Role List ── */}
      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {Array(3).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", padding: "60px 20px", gap: 14,
          background: "var(--card-bg)", border: "1px solid var(--glass-border)",
          borderRadius: 20, backdropFilter: "blur(12px)", textAlign: "center",
        }}>
          <div style={{ width: 60, height: 60, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", background: "var(--card-hover)" }}>
            <Briefcase size={26} style={{ color: "var(--text-muted)" }} />
          </div>
          <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif", margin: 0 }}>
            {search ? "No roles match your search" : "No roles configured yet"}
          </p>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0 }}>
            {search ? "Try a different keyword" : "Click 'New Role' above to define your first job opening"}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map((role, i) => (
            <RoleCard
              key={role.id}
              role={role}
              index={i}
              expanded={expandedId === role.id}
              onToggle={() => setExpanded(expandedId === role.id ? null : role.id)}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <style>{`
        @keyframes cardIn  { from { opacity:0; transform:translateY(8px); }  to { opacity:1; transform:none; } }
        @keyframes formSlide { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:none; } }
        @keyframes expandIn  { from { opacity:0; transform:translateY(-5px); }  to { opacity:1; transform:none; } }
        @keyframes shimmer   { 0%,100% { opacity:.4; } 50% { opacity:.9; } }
      `}</style>
    </div>
  );
}