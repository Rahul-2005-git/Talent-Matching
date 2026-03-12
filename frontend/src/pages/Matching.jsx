import { useEffect, useState, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";
import {
  Zap, Download, ChevronDown, Briefcase, Users,
  TrendingUp, CheckCircle, Target, BarChart2, RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import MatchResults from "../components/MatchResults";
import { getRoles, runMatching } from "../services/api";

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const scoreColor = (s) => s >= 80 ? "#22c55e" : s >= 60 ? "#6366f1" : s >= 40 ? "#f59e0b" : "#ef4444";
const scoreLabel = (s) => s >= 80 ? "Excellent" : s >= 60 ? "Good" : s >= 40 ? "Fair" : "Poor";

const DIST_COLORS = ["#ef4444","#f59e0b","#f59e0b","#6366f1","#22c55e"];

/* ─── Role Selector Card ─────────────────────────────────────────────────────── */
function RoleCard({ role, selected, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%", textAlign: "left", cursor: "pointer",
        padding: "14px 16px", borderRadius: 14,
        background: selected ? "rgba(99,102,241,0.12)" : "var(--card-hover)",
        border: `2px solid ${selected ? "var(--accent)" : "var(--border)"}`,
        transition: "all 0.2s ease",
        transform: selected ? "scale(1.01)" : "scale(1)",
        boxShadow: selected ? "0 4px 20px var(--accent-glow)" : "none",
        display: "flex", alignItems: "center", gap: 12,
      }}
    >
      <div style={{
        width: 38, height: 38, borderRadius: 10, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: selected ? "rgba(99,102,241,0.25)" : "var(--border)",
      }}>
        <Briefcase size={16} style={{ color: selected ? "var(--accent)" : "var(--text-muted)" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 13, fontWeight: 700, color: selected ? "var(--accent)" : "var(--text-primary)",
          margin: 0, fontFamily: "'Syne', sans-serif", lineHeight: 1.3,
        }}>{role.title}</p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "2px 0 0" }}>
          {role.required_skills?.length || 0} required skills
        </p>
      </div>
      {selected && (
        <CheckCircle size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
      )}
    </button>
  );
}

/* ─── Animated Run Button ────────────────────────────────────────────────────── */
function RunButton({ running, disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center", gap: 9,
        padding: "14px 32px", borderRadius: 14, border: "none", cursor: disabled ? "not-allowed" : "pointer",
        background: disabled ? "var(--border)" : running ? "linear-gradient(135deg,#8b5cf6,#6366f1)" : "var(--accent-gradient)",
        color: disabled ? "var(--text-muted)" : "#fff",
        fontSize: 15, fontWeight: 700, fontFamily: "'Syne', sans-serif",
        opacity: disabled && !running ? 0.5 : 1,
        transition: "all 0.3s ease",
        boxShadow: disabled ? "none" : "0 6px 24px var(--accent-glow)",
        minWidth: 180,
        position: "relative", overflow: "hidden",
      }}
    >
      {running && (
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)",
          animation: "shimmerRun 1.4s ease-in-out infinite",
        }} />
      )}
      {running
        ? <><RefreshCw size={16} style={{ animation: "spin 1s linear infinite" }} /> Matching…</>
        : <><Zap size={16} /> Run Matching</>
      }
      <style>{`
        @keyframes shimmerRun { 0% { transform:translateX(-100%); } 100% { transform:translateX(100%); } }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>
    </button>
  );
}

/* ─── Stat Card ─────────────────────────────────────────────────────────────── */
function StatCard({ label, value, color, icon: Icon, delay }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div
      className="card"
      style={{
        padding: "18px 20px", display: "flex", flexDirection: "column", gap: 10,
        opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(12px)",
        transition: "opacity 0.4s ease, transform 0.4s ease",
        borderLeft: `3px solid ${color}`,
        position: "relative", overflow: "hidden",
      }}
    >
      <div style={{
        position: "absolute", top: -10, right: -10,
        width: 60, height: 60, borderRadius: "50%",
        background: color, filter: "blur(22px)", opacity: 0.18,
      }} />
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: color + "22",
        }}>
          <Icon size={14} style={{ color }} />
        </div>
        <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0, textTransform: "uppercase", letterSpacing: "0.07em", fontFamily: "'Syne', sans-serif" }}>
          {label}
        </p>
      </div>
      <p style={{ fontSize: 26, fontWeight: 800, color, margin: 0, fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>
        {value}
      </p>
    </div>
  );
}

/* ─── Custom Tooltip ─────────────────────────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      borderRadius: 10, padding: "8px 12px", backdropFilter: "blur(16px)",
      fontSize: 12,
    }}>
      <p style={{ color: "var(--text-secondary)", margin: 0 }}>{label}</p>
      <p style={{ color: "var(--accent)", fontWeight: 700, margin: "3px 0 0" }}>{payload[0].value} candidates</p>
    </div>
  );
};

/* ─── Matching Page ──────────────────────────────────────────────────────────── */
export default function Matching() {
  const [roles, setRoles]               = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [results, setResults]           = useState([]);
  const [meta, setMeta]                 = useState(null);
  const [running, setRunning]           = useState(false);
  const [ran, setRan]                   = useState(false);
  const [rolesOpen, setRolesOpen]       = useState(true);
  const resultsRef                      = useRef(null);

  useEffect(() => {
    getRoles().then(d => setRoles(d.roles || [])).catch(console.error);
  }, []);

  const handleRun = async () => {
    if (!selectedRole) { toast.error("Please select a role first"); return; }
    setRunning(true); setRan(false);
    try {
      const res = await runMatching(selectedRole.id);
      setResults(res.results);
      setMeta({ role_title: res.role_title, total: res.total_candidates });
      setRan(true);
      setRolesOpen(false);
      toast.success(`Matched ${res.results.length} candidates!`);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 200);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRunning(false);
    }
  };

  const handleExportCSV = () => {
    if (!results.length) return;
    const header = "Rank,Name,Score,Experience,Education,Location\n";
    const rows = results.map(r =>
      `${r.rank},"${r.candidate_name}",${r.final_score},${r.experience_years},"${r.education}","${r.location}"`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `matching_${meta?.role_title?.replace(/\s+/g, "_")}.csv`;
    a.click();
    toast.success("CSV exported!");
  };

  const dist = ran ? [
    { range: "0–20",  count: results.filter(r => r.final_score < 20).length },
    { range: "20–40", count: results.filter(r => r.final_score >= 20 && r.final_score < 40).length },
    { range: "40–60", count: results.filter(r => r.final_score >= 40 && r.final_score < 60).length },
    { range: "60–80", count: results.filter(r => r.final_score >= 60 && r.final_score < 80).length },
    { range: "80–100",count: results.filter(r => r.final_score >= 80).length },
  ] : [];

  const topScore   = ran ? Math.max(...results.map(r => r.final_score)) : 0;
  const avgScore   = ran ? Math.round(results.reduce((a, r) => a + r.final_score, 0) / results.length) : 0;
  const excellent  = ran ? results.filter(r => r.final_score >= 80).length : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 1100, margin: "0 auto" }}>

      {/* ── Page Header ── */}
      <div style={{
        opacity: 1,
        animation: "fadeSlide 0.4s ease",
      }}>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--accent)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
          AI Engine
        </p>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--text-primary)", margin: "4px 0 0", fontFamily: "'Syne', sans-serif" }}>
          Run Matching
        </h1>
        <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 0" }}>
          Select a role and let AI rank all candidates by match score
        </p>
      </div>

      {/* ── Role Selector Panel ── */}
      <div className="card" style={{ overflow: "hidden" }}>
        {/* Collapsible header */}
        <button
          onClick={() => setRolesOpen(v => !v)}
          style={{
            width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "16px 20px", background: "none", border: "none", cursor: "pointer",
            borderBottom: rolesOpen ? "1px solid var(--border)" : "none",
            transition: "border 0.2s",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: 9,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(99,102,241,0.15)",
            }}>
              <Target size={15} style={{ color: "var(--accent)" }} />
            </div>
            <div style={{ textAlign: "left" }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                {selectedRole ? `Selected: ${selectedRole.title}` : "Select a Job Role"}
              </p>
              <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>
                {roles.length} roles available
              </p>
            </div>
          </div>
          <ChevronDown
            size={16}
            style={{
              color: "var(--text-muted)",
              transform: rolesOpen ? "rotate(180deg)" : "none",
              transition: "transform 0.3s",
            }}
          />
        </button>

        {/* Role list */}
        {rolesOpen && (
          <div style={{ padding: "16px 20px", animation: "fadeSlide 0.25s ease" }}>
            {roles.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  No roles configured. Go to{" "}
                  <a href="/roles" style={{ color: "var(--accent)" }}>Job Roles</a> to add one.
                </p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
                {roles.map((r, i) => (
                  <div key={r.id} style={{ animation: `fadeSlide 0.3s ease ${i * 50}ms both` }}>
                    <RoleCard
                      role={r}
                      selected={selectedRole?.id === r.id}
                      onClick={() => setSelectedRole(r)}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Run Controls ── */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 12,
        padding: "18px 22px", borderRadius: 16,
        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
        backdropFilter: "blur(14px)",
      }}>
        <div>
          {selectedRole ? (
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CheckCircle size={16} style={{ color: "#22c55e" }} />
              <span style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 600 }}>
                Ready to match <span style={{ color: "var(--accent)" }}>{selectedRole.title}</span>
              </span>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0 }}>
              ← Select a role above to begin
            </p>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {ran && (
            <button
              onClick={handleExportCSV}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "12px 20px", borderRadius: 12,
                background: "var(--card-hover)", border: "1px solid var(--border)",
                color: "var(--text-secondary)", fontSize: 13, fontWeight: 600,
                cursor: "pointer", transition: "all 0.2s", fontFamily: "'Syne', sans-serif",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--text-primary)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)";  e.currentTarget.style.color = "var(--text-secondary)"; }}
            >
              <Download size={15} /> Export CSV
            </button>
          )}
          <RunButton running={running} disabled={!selectedRole} onClick={handleRun} />
        </div>
      </div>

      {/* ── Results Summary ── */}
      {ran && meta && (
        <div style={{ animation: "fadeSlide 0.4s ease" }}>

          {/* Role banner */}
          <div style={{
            padding: "14px 20px", borderRadius: 14, marginBottom: 18,
            background: "linear-gradient(135deg,rgba(99,102,241,0.12),rgba(139,92,246,0.12))",
            border: "1px solid rgba(99,102,241,0.25)",
            display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(99,102,241,0.2)",
              }}>
                <Zap size={16} style={{ color: "var(--accent)" }} />
              </div>
              <div>
                <p style={{ fontSize: 15, fontWeight: 800, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                  {meta.role_title}
                </p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", margin: 0 }}>
                  {meta.total} candidates evaluated
                </p>
              </div>
            </div>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: "4px 12px", borderRadius: 99,
              background: "rgba(34,197,94,0.15)", color: "#22c55e",
              border: "1px solid rgba(34,197,94,0.3)",
            }}>
              ✓ Matching complete
            </span>
          </div>

          {/* Stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: 12, marginBottom: 18 }}>
            <StatCard label="Total Matched"   value={results.length} color="#6366f1" icon={Users}      delay={0}   />
            <StatCard label="Top Score"       value={`${topScore}%`} color="#22c55e" icon={TrendingUp}  delay={60}  />
            <StatCard label="Avg Score"       value={`${avgScore}%`} color="#06b6d4" icon={BarChart2}   delay={120} />
            <StatCard label="Excellent (≥80)" value={excellent}       color="#10b981" icon={CheckCircle} delay={180} />
          </div>

          {/* Distribution chart */}
          <div className="card" style={{ padding: "20px 22px" }}>
            <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-muted)", margin: "0 0 16px", fontFamily: "'Syne', sans-serif" }}>
              Score Distribution
            </p>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={dist} margin={{ left: -16, right: 8, top: 4 }} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(99,102,241,0.06)" }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {dist.map((_, i) => (
                    <Cell key={i} fill={DIST_COLORS[i]} fillOpacity={0.85} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ── Results Table ── */}
      <div ref={resultsRef}>
        <MatchResults results={results} loading={running} />
      </div>

      <style>{`
        @keyframes fadeSlide { from { opacity:0; transform:translateY(-10px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}