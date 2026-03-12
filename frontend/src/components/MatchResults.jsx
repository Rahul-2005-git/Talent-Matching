import { Link } from "react-router-dom";
import { Trophy, Medal, Award, Eye, ChevronDown, ChevronUp, ArrowUpDown, Zap } from "lucide-react";
import { useState, useEffect } from "react";

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const SKILL_COLORS = ["skill-blue","skill-purple","skill-green","skill-orange","skill-pink"];
const AVATAR_GRADS = [
  "linear-gradient(135deg,#6366f1,#8b5cf6)",
  "linear-gradient(135deg,#06b6d4,#6366f1)",
  "linear-gradient(135deg,#10b981,#06b6d4)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#ec4899,#8b5cf6)",
];
function avatarGrad(name = "") { return AVATAR_GRADS[name.charCodeAt(0) % AVATAR_GRADS.length]; }
function initials(name = "") { return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() || "?"; }
const scoreColor = (s) => s >= 80 ? "#22c55e" : s >= 60 ? "#6366f1" : s >= 40 ? "#f59e0b" : "#ef4444";
const scoreLabel = (s) => s >= 80 ? "Excellent" : s >= 60 ? "Good" : s >= 40 ? "Fair" : "Poor";

/* ─── Avatar ─────────────────────────────────────────────────────────────────── */
function Avatar({ name, size = 38 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.28, flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: avatarGrad(name), color: "#fff",
      fontSize: size * 0.34, fontWeight: 800, fontFamily: "'Syne', sans-serif",
      boxShadow: "0 2px 10px rgba(0,0,0,0.25)",
    }}>
      {initials(name)}
    </div>
  );
}

/* ─── Rank Icon ──────────────────────────────────────────────────────────────── */
function RankIcon({ rank }) {
  if (rank === 1) return <Trophy  size={18} style={{ color: "#f59e0b", filter: "drop-shadow(0 0 6px #f59e0b88)" }} />;
  if (rank === 2) return <Medal   size={18} style={{ color: "#94a3b8", filter: "drop-shadow(0 0 6px #94a3b888)" }} />;
  if (rank === 3) return <Award   size={18} style={{ color: "#92400e", filter: "drop-shadow(0 0 6px #92400e88)" }} />;
  return <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", minWidth: 18, textAlign: "center" }}>#{rank}</span>;
}

/* ─── Animated Score Bar ─────────────────────────────────────────────────────── */
function ScoreBar({ score, delay = 0 }) {
  const [w, setW] = useState(0);
  const color = scoreColor(score);
  useEffect(() => { const t = setTimeout(() => setW(score), 300 + delay); return () => clearTimeout(t); }, [score, delay]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ flex: 1, height: 6, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 99,
          width: `${w}%`, background: color,
          boxShadow: `0 0 8px ${color}55`,
          transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
        }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 800, color, minWidth: 38, textAlign: "right", fontFamily: "'Syne', sans-serif" }}>
        {score}%
      </span>
    </div>
  );
}

/* ─── Breakdown Drawer ───────────────────────────────────────────────────────── */
function BreakdownDrawer({ breakdown, open }) {
  if (!breakdown || !open) return null;
  return (
    <div style={{
      padding: "14px 16px",
      background: "var(--card-hover)",
      borderTop: "1px solid var(--border-subtle)",
      animation: "drawerIn 0.2s ease",
    }}>
      <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", margin: "0 0 12px", fontFamily: "'Syne', sans-serif" }}>
        Score Breakdown
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 10 }}>
        {Object.entries(breakdown).map(([key, val]) => {
          const sc = val.raw_score ?? val;
          const c = scoreColor(sc);
          return (
            <div key={key} style={{
              padding: "10px 12px", borderRadius: 10,
              background: "var(--card-bg)", border: "1px solid var(--border)",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 11, textTransform: "capitalize", color: "var(--text-secondary)", fontWeight: 500 }}>{key}</span>
                <span style={{ fontSize: 12, fontWeight: 800, color: c }}>{sc}%</span>
              </div>
              <div style={{ height: 4, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
                <div style={{
                  height: "100%", width: `${sc}%`, background: c,
                  borderRadius: 99, boxShadow: `0 0 6px ${c}55`,
                  transition: "width 0.7s ease",
                }} />
              </div>
              <p style={{ fontSize: 9, color: "var(--text-muted)", margin: "4px 0 0" }}>
                {scoreLabel(sc)}
              </p>
            </div>
          );
        })}
      </div>
      <style>{`@keyframes drawerIn { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}

/* ─── Podium Card (top 3) ────────────────────────────────────────────────────── */
function PodiumCard({ r, position }) {
  const [vis, setVis] = useState(false);
  const medalColors = ["#f59e0b","#94a3b8","#b45309"];
  const heightMap   = [100, 70, 50];
  const color = scoreColor(r.final_score);

  useEffect(() => { const t = setTimeout(() => setVis(true), position * 120); return () => clearTimeout(t); }, [position]);

  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", flex: 1,
      opacity: vis ? 1 : 0, transform: vis ? "translateY(0)" : "translateY(20px)",
      transition: "opacity 0.5s ease, transform 0.5s ease",
    }}>
      {/* Rank icon */}
      <div style={{ marginBottom: 8 }}>
        <RankIcon rank={r.rank} />
      </div>

      {/* Card */}
      <div style={{
        width: "100%", padding: "16px 14px",
        borderRadius: 16, textAlign: "center",
        background: position === 0
          ? "linear-gradient(135deg,rgba(245,158,11,0.15),rgba(99,102,241,0.1))"
          : "var(--card-bg)",
        border: `2px solid ${position === 0 ? "rgba(245,158,11,0.4)" : "var(--glass-border)"}`,
        backdropFilter: "blur(14px)",
        boxShadow: position === 0 ? "0 8px 32px rgba(245,158,11,0.2)" : "var(--shadow-card)",
        transform: position === 0 ? "scale(1.04)" : "scale(1)",
        position: "relative", overflow: "hidden",
      }}>
        {position === 0 && (
          <div style={{
            position: "absolute", top: -16, right: -16,
            width: 64, height: 64, borderRadius: "50%",
            background: "#f59e0b", filter: "blur(20px)", opacity: 0.2,
          }} />
        )}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <Avatar name={r.candidate_name} size={42} />
        </div>
        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
          {r.candidate_name}
        </p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "2px 0 8px" }}>
          {r.experience_years}y · {r.location || "—"}
        </p>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 4,
          padding: "4px 12px", borderRadius: 99,
          background: color + "20", border: `1px solid ${color}40`,
        }}>
          <span style={{ fontSize: 16, fontWeight: 800, color, fontFamily: "'Syne', sans-serif" }}>
            {r.final_score}%
          </span>
        </div>
      </div>

      {/* Podium base */}
      <div style={{
        width: "100%", borderRadius: "0 0 8px 8px",
        height: heightMap[position],
        background: `linear-gradient(180deg, ${medalColors[position]}33, ${medalColors[position]}11)`,
        border: `1px solid ${medalColors[position]}44`,
        borderTop: "none",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <span style={{ fontSize: 22, fontWeight: 900, color: medalColors[position], opacity: 0.5, fontFamily: "'Syne', sans-serif" }}>
          {r.rank}
        </span>
      </div>
    </div>
  );
}

/* ─── Skeleton Row ───────────────────────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr>
      {[24, 140, 160, 60, 140, 100, 60].map((w, i) => (
        <td key={i} style={{ padding: "14px 16px" }}>
          <div style={{ height: 11, width: w, borderRadius: 6, background: "var(--border)", animation: "shimmer 1.4s ease-in-out infinite" }} />
        </td>
      ))}
    </tr>
  );
}

/* ─── Table Row ──────────────────────────────────────────────────────────────── */
function ResultRow({ r, index }) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isPodium = r.rank <= 3;

  return (
    <>
      <tr
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          borderBottom: open ? "none" : "1px solid var(--border-subtle)",
          background: hovered ? "var(--card-hover)" : isPodium ? `${scoreColor(r.final_score)}06` : "transparent",
          transition: "background 0.15s",
          animation: `rowIn 0.3s ease ${index * 25}ms both`,
        }}
      >
        {/* Rank */}
        <td style={{ padding: "12px 16px", width: 48, textAlign: "center" }}>
          <RankIcon rank={r.rank} />
        </td>

        {/* Candidate */}
        <td style={{ padding: "12px 16px", minWidth: 160 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Avatar name={r.candidate_name} size={34} />
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                {r.candidate_name}
              </p>
              <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "1px 0 0" }}>
                {r.education || "—"}
              </p>
            </div>
          </div>
        </td>

        {/* Skills */}
        <td style={{ padding: "12px 16px", maxWidth: 200 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {(r.skills || []).slice(0, 3).map((s, i) => (
              <span key={s} className={`skill-badge ${SKILL_COLORS[i % 5]}`} style={{ fontSize: 10 }}>{s}</span>
            ))}
            {r.skills?.length > 3 && (
              <span className="skill-badge skill-gray" style={{ fontSize: 10 }}>+{r.skills.length - 3}</span>
            )}
          </div>
        </td>

        {/* Exp */}
        <td style={{ padding: "12px 16px", whiteSpace: "nowrap" }}>
          <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{r.experience_years}y</span>
        </td>

        {/* Score bar */}
        <td style={{ padding: "12px 16px", minWidth: 180 }}>
          <ScoreBar score={r.final_score} delay={index * 25} />
        </td>

        {/* Label badge */}
        <td style={{ padding: "12px 16px" }}>
          <span style={{
            fontSize: 10, fontWeight: 700, padding: "3px 9px", borderRadius: 99,
            background: scoreColor(r.final_score) + "18",
            color: scoreColor(r.final_score),
            border: `1px solid ${scoreColor(r.final_score)}30`,
            fontFamily: "'Syne', sans-serif",
          }}>
            {scoreLabel(r.final_score)}
          </span>
        </td>

        {/* Actions */}
        <td style={{ padding: "12px 16px" }}>
          <div style={{ display: "flex", gap: 6 }}>
            {r.breakdown && (
              <button
                onClick={() => setOpen(v => !v)}
                title="Toggle breakdown"
                style={{
                  width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: open ? "rgba(99,102,241,0.15)" : "var(--card-hover)",
                  border: `1px solid ${open ? "var(--accent)" : "var(--border)"}`,
                  color: open ? "var(--accent)" : "var(--text-muted)",
                  cursor: "pointer", transition: "all 0.15s",
                }}
              >
                {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
              </button>
            )}
            <Link to={`/candidate/${r.candidate_id}`}>
              <button style={{
                display: "flex", alignItems: "center", gap: 4,
                padding: "5px 10px", borderRadius: 8,
                background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
                color: "var(--accent)", fontSize: 11, fontWeight: 600, cursor: "pointer",
                transition: "background 0.15s", whiteSpace: "nowrap",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(99,102,241,0.2)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(99,102,241,0.1)"}
              >
                <Eye size={11} /> View
              </button>
            </Link>
          </div>
        </td>
      </tr>

      {/* Breakdown drawer row */}
      {open && (
        <tr style={{ borderBottom: "1px solid var(--border-subtle)" }}>
          <td colSpan={7} style={{ padding: 0 }}>
            <BreakdownDrawer breakdown={r.breakdown} open={open} />
          </td>
        </tr>
      )}
    </>
  );
}

/* ─── MatchResults ───────────────────────────────────────────────────────────── */
export default function MatchResults({ results, loading }) {

  const [sortDir, setSortDir] = useState("desc");
  const [filterMin, setFilterMin] = useState(0);

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="card" style={{ overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
          <div style={{ width: 20, height: 20, border: "2px solid var(--border)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Running AI matching engine…</span>
          <style>{`@keyframes spin { to { transform:rotate(360deg); } }`}</style>
        </div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>{Array(6).fill(0).map((_, i) => <SkeletonRow key={i} />)}</tbody>
        </table>
        <style>{`@keyframes shimmer { 0%,100% { opacity:.4; } 50% { opacity:.9; } }`}</style>
      </div>
    );
  }

  /* ── Empty ── */
  if (!results?.length) {
    return (
      <div className="card" style={{
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", padding: "56px 20px", gap: 14, textAlign: "center",
      }}>
        <div style={{
          width: 60, height: 60, borderRadius: 18,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "rgba(99,102,241,0.1)",
        }}>
          <Zap size={26} style={{ color: "var(--accent)", opacity: 0.5 }} />
        </div>
        <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif", margin: 0 }}>
          No results yet
        </p>
        <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0, maxWidth: 280, lineHeight: 1.6 }}>
          Select a role above and click Run Matching to rank candidates.
        </p>
      </div>
    );
  }

  /* ── Sort + filter ── */
  const sorted = [...results]
    .filter(r => r.final_score >= filterMin)
    .sort((a, b) => sortDir === "desc" ? b.final_score - a.final_score : a.final_score - b.final_score);

  const top3 = results.slice(0, 3);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Podium ── */}
      <div style={{ animation: "fadeSlide 0.4s ease" }}>
        <p style={{
          fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em",
          color: "var(--text-muted)", margin: "0 0 14px", fontFamily: "'Syne', sans-serif",
        }}>Top Candidates</p>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end" }}>
          {/* Reorder: 2nd, 1st, 3rd for visual podium effect */}
          {[top3[1], top3[0], top3[2]].filter(Boolean).map((r, i) => (
            <PodiumCard key={r.candidate_id} r={r} position={i === 1 ? 0 : i === 0 ? 1 : 2} />
          ))}
        </div>
      </div>

      {/* ── Full results table ── */}
      <div className="card" style={{ overflow: "hidden" }}>

        {/* Table toolbar */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 16px", borderBottom: "1px solid var(--border)",
          flexWrap: "wrap", gap: 8,
          background: "var(--card-hover)",
        }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
            All Results <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>({sorted.length})</span>
          </p>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            {/* Min score filter */}
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Min score:</span>
              {[0, 40, 60, 80].map(v => (
                <button
                  key={v}
                  onClick={() => setFilterMin(v)}
                  style={{
                    padding: "4px 10px", borderRadius: 8, border: "1px solid var(--border)",
                    background: filterMin === v ? "var(--accent-gradient)" : "var(--card-bg)",
                    color: filterMin === v ? "#fff" : "var(--text-muted)",
                    fontSize: 11, fontWeight: 600, cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  {v === 0 ? "All" : `${v}%+`}
                </button>
              ))}
            </div>

            {/* Sort */}
            <button
              onClick={() => setSortDir(v => v === "desc" ? "asc" : "desc")}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "5px 10px", borderRadius: 8,
                background: "var(--card-bg)", border: "1px solid var(--border)",
                color: "var(--text-secondary)", fontSize: 11, fontWeight: 600, cursor: "pointer",
              }}
            >
              <ArrowUpDown size={12} />
              {sortDir === "desc" ? "Highest first" : "Lowest first"}
            </button>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["", "Candidate", "Skills", "Exp", "Match Score", "Rating", ""].map(h => (
                  <th key={h} style={{
                    padding: "10px 16px", textAlign: "left",
                    fontSize: 9, fontWeight: 700, textTransform: "uppercase",
                    letterSpacing: "0.09em", color: "var(--text-muted)",
                    fontFamily: "'Syne', sans-serif", whiteSpace: "nowrap",
                    background: "rgba(0,0,0,0.06)",
                  }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((r, i) => <ResultRow key={r.candidate_id + r.rank} r={r} index={i} />)}
            </tbody>
          </table>
        </div>

        {sorted.length === 0 && (
          <div style={{ padding: "32px", textAlign: "center" }}>
            <p style={{ fontSize: 13, color: "var(--text-muted)" }}>No candidates above {filterMin}% threshold.</p>
          </div>
        )}
      </div>

      <style>{`
        @keyframes rowIn { from { opacity:0; transform:translateX(-8px); } to { opacity:1; transform:translateX(0); } }
        @keyframes fadeSlide { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}