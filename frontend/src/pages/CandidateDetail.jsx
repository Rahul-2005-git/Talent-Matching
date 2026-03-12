import { Link } from "react-router-dom";
import { ExternalLink, Trash2, ChevronLeft, ChevronRight, Eye, Users, Briefcase } from "lucide-react";
import { useState } from "react";

const SKILL_COLORS = ["skill-blue","skill-purple","skill-green","skill-orange","skill-pink"];

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#6366f1,#8b5cf6)",
  "linear-gradient(135deg,#06b6d4,#6366f1)",
  "linear-gradient(135deg,#10b981,#06b6d4)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#ec4899,#8b5cf6)",
];

function avatarGrad(name = "") { return AVATAR_GRADIENTS[name.charCodeAt(0) % AVATAR_GRADIENTS.length]; }
function initials(name = "") { return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() || "?"; }
function expLabel(y) { return y >= 8 ? "Senior" : y >= 3 ? "Mid" : "Junior"; }
function expColor(y) { return y >= 8 ? "#10b981" : y >= 3 ? "#6366f1" : "#f59e0b"; }

/* ─── Avatar ─────────────────────────────────────────────────────────────────── */
function Avatar({ name, size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size * 0.28, flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: avatarGrad(name), color: "#fff",
      fontSize: size * 0.35, fontWeight: 800, fontFamily: "'Syne', sans-serif",
      boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
    }}>
      {initials(name)}
    </div>
  );
}

/* ─── Exp Badge ──────────────────────────────────────────────────────────────── */
function ExpBadge({ years }) {
  const color = expColor(years);
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 99,
      background: color + "18", color, border: `1px solid ${color}33`,
      fontFamily: "'Syne', sans-serif", whiteSpace: "nowrap",
    }}>
      {expLabel(years)}
    </span>
  );
}

/* ─── Skeleton Row ────────────────────────────────────────────────────────────── */
function SkeletonRow() {
  return (
    <tr>
      {[40, 160, 200, 80, 100, 100, 70].map((w, i) => (
        <td key={i} style={{ padding: "14px 16px" }}>
          <div style={{
            height: 12, borderRadius: 6, width: w,
            background: "var(--border)",
            animation: "shimmer 1.4s ease-in-out infinite",
          }} />
        </td>
      ))}
      <style>{`
        @keyframes shimmer {
          0%, 100% { opacity: 0.4; } 50% { opacity: 0.9; }
        }
      `}</style>
    </tr>
  );
}

/* ─── Grid Card ──────────────────────────────────────────────────────────────── */
function CandidateCard({ c, onDelete, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "var(--card-bg)", border: `1px solid ${hovered ? "var(--accent)" : "var(--glass-border)"}`,
        borderRadius: 16, padding: "18px",
        backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
        boxShadow: hovered ? "0 8px 30px rgba(99,102,241,0.2)" : "var(--shadow-card)",
        transition: "all 0.25s ease",
        transform: hovered ? "translateY(-3px)" : "none",
        cursor: "default",
        animation: `cardIn 0.35s ease ${delay}ms both`,
      }}
    >
      {/* Top row */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
        <Avatar name={c.name} size={42} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <Link
              to={`/candidate/${c.id}`}
              style={{
                fontSize: 14, fontWeight: 700, color: "var(--text-primary)",
                textDecoration: "none", fontFamily: "'Syne', sans-serif",
              }}
              onMouseEnter={e => e.target.style.color = "var(--accent)"}
              onMouseLeave={e => e.target.style.color = "var(--text-primary)"}
            >
              {c.name}
            </Link>
            {c.linkedin_url && (
              <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer"
                style={{ color: "#60a5fa", display: "flex" }}>
                <ExternalLink size={11} />
              </a>
            )}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
            <ExpBadge years={c.experience_years} />
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{c.experience_years}y exp</span>
          </div>
        </div>
      </div>

      {/* Skills */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>
        {(c.skills || []).slice(0, 5).map((s, i) => (
          <span key={s} className={`skill-badge ${SKILL_COLORS[i % 5]}`} style={{ fontSize: 10 }}>{s}</span>
        ))}
        {c.skills?.length > 5 && (
          <span className="skill-badge skill-gray" style={{ fontSize: 10 }}>+{c.skills.length - 5}</span>
        )}
      </div>

      {/* Meta */}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        {c.location && (
          <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3 }}>
            📍 {c.location}
          </span>
        )}
        {c.education && (
          <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 3 }}>
            🎓 {c.education}
          </span>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", gap: 6, borderTop: "1px solid var(--border-subtle)", paddingTop: 12 }}>
        <Link
          to={`/candidate/${c.id}`}
          style={{
            flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
            padding: "7px", borderRadius: 9,
            background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)",
            color: "var(--accent)", fontSize: 12, fontWeight: 600, textDecoration: "none",
            transition: "all 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(99,102,241,0.22)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(99,102,241,0.12)"}
        >
          <Eye size={12} /> View
        </Link>
        {onDelete && (
          <button
            onClick={() => onDelete(c.id)}
            style={{
              width: 32, height: 32, borderRadius: 9, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)",
              color: "#ef4444", cursor: "pointer", transition: "all 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.18)"}
            onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── Empty State ─────────────────────────────────────────────────────────────── */
function EmptyState() {
  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", padding: "60px 20px", gap: 14,
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: 18,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "var(--card-hover)",
      }}>
        <Users size={28} style={{ color: "var(--text-muted)" }} />
      </div>
      <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif", margin: 0 }}>
        No candidates found
      </p>
      <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0, textAlign: "center", maxWidth: 280, lineHeight: 1.6 }}>
        Try adjusting your filters or upload a dataset to get started.
      </p>
    </div>
  );
}

/* ─── Pagination ─────────────────────────────────────────────────────────────── */
function Pagination({ page, pages, total, onPageChange }) {
  const start = (page - 1) * 20 + 1;
  const end   = Math.min(page * 20, total);

  const pageNums = () => {
    const arr = [];
    const range = (a, b) => { for (let i = a; i <= b; i++) arr.push(i); };
    if (pages <= 7) { range(1, pages); }
    else if (page <= 4) { range(1, 5); arr.push("…"); arr.push(pages); }
    else if (page >= pages - 3) { arr.push(1); arr.push("…"); range(pages - 4, pages); }
    else { arr.push(1); arr.push("…"); range(page - 1, page + 1); arr.push("…"); arr.push(pages); }
    return arr;
  };

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 16px", borderTop: "1px solid var(--border)", flexWrap: "wrap", gap: 8,
    }}>
      <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
        Showing <strong style={{ color: "var(--text-secondary)" }}>{start}–{end}</strong> of{" "}
        <strong style={{ color: "var(--text-secondary)" }}>{total.toLocaleString()}</strong>
      </span>

      <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
        <button
          onClick={() => onPageChange(page - 1)} disabled={page <= 1}
          style={{
            width: 32, height: 32, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-hover)", border: "1px solid var(--border)",
            color: "var(--text-muted)", cursor: page <= 1 ? "not-allowed" : "pointer",
            opacity: page <= 1 ? 0.35 : 1, transition: "all 0.15s",
          }}
        >
          <ChevronLeft size={14} />
        </button>

        {pageNums().map((n, i) => (
          <button
            key={i}
            onClick={() => typeof n === "number" && onPageChange(n)}
            disabled={n === "…"}
            style={{
              minWidth: 32, height: 32, borderRadius: 8, padding: "0 4px",
              display: "flex", alignItems: "center", justifyContent: "center",
              background: n === page ? "var(--accent-gradient)" : "var(--card-hover)",
              border: `1px solid ${n === page ? "transparent" : "var(--border)"}`,
              color: n === page ? "#fff" : n === "…" ? "var(--text-muted)" : "var(--text-secondary)",
              cursor: n === "…" ? "default" : "pointer",
              fontSize: 12, fontWeight: n === page ? 700 : 500,
              boxShadow: n === page ? "0 2px 8px var(--accent-glow)" : "none",
              transition: "all 0.15s",
            }}
          >
            {n}
          </button>
        ))}

        <button
          onClick={() => onPageChange(page + 1)} disabled={page >= pages}
          style={{
            width: 32, height: 32, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "var(--card-hover)", border: "1px solid var(--border)",
            color: "var(--text-muted)", cursor: page >= pages ? "not-allowed" : "pointer",
            opacity: page >= pages ? 0.35 : 1, transition: "all 0.15s",
          }}
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

/* ─── CandidateTable ──────────────────────────────────────────────────────────── */
export default function CandidateTable({ candidates, total, page, pages, onPageChange, onDelete, loading, view = "table" }) {

  /* ── Grid View ── */
  if (view === "grid") {
    return (
      <div>
        {loading ? (
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14,
          }}>
            {Array(8).fill(0).map((_, i) => (
              <div key={i} style={{
                height: 200, borderRadius: 16,
                background: "var(--card-bg)", border: "1px solid var(--border)",
                animation: "shimmer 1.4s ease-in-out infinite",
              }} />
            ))}
          </div>
        ) : !candidates?.length ? (
          <div className="card"><EmptyState /></div>
        ) : (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 14 }}>
              {candidates.map((c, i) => (
                <CandidateCard key={c.id || i} c={c} onDelete={onDelete} delay={i * 40} />
              ))}
            </div>
            {pages > 1 && (
              <div className="card" style={{ marginTop: 14 }}>
                <Pagination page={page} pages={pages} total={total} onPageChange={onPageChange} />
              </div>
            )}
          </>
        )}
        <style>{`
          @keyframes cardIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:translateY(0); } }
          @keyframes shimmer { 0%,100% { opacity:.4; } 50% { opacity:.8; } }
        `}</style>
      </div>
    );
  }

  /* ── Table View ── */
  return (
    <div className="card" style={{ overflow: "hidden" }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)" }}>
              {["", "Candidate", "Skills", "Level", "Education", "Location", "Actions"].map(h => (
                <th key={h} style={{
                  padding: "12px 16px", textAlign: "left",
                  fontSize: 10, fontWeight: 700, textTransform: "uppercase",
                  letterSpacing: "0.08em", color: "var(--text-muted)",
                  fontFamily: "'Syne', sans-serif", whiteSpace: "nowrap",
                  background: "var(--card-hover)",
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(8).fill(0).map((_, i) => <SkeletonRow key={i} />)
              : !candidates?.length
                ? <tr><td colSpan={7}><EmptyState /></td></tr>
                : candidates.map((c, rowIdx) => <TableRow key={c.id || rowIdx} c={c} onDelete={onDelete} index={rowIdx} />)
            }
          </tbody>
        </table>
      </div>

      {!loading && candidates?.length > 0 && pages > 1 && (
        <Pagination page={page} pages={pages} total={total} onPageChange={onPageChange} />
      )}
    </div>
  );
}

/* ─── Table Row ──────────────────────────────────────────────────────────────── */
function TableRow({ c, onDelete, index }) {
  const [hovered, setHovered] = useState(false);

  return (
    <tr
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        borderBottom: "1px solid var(--border-subtle)",
        background: hovered ? "var(--card-hover)" : "transparent",
        transition: "background 0.15s",
        animation: `rowIn 0.3s ease ${index * 30}ms both`,
      }}
    >
      {/* Avatar */}
      <td style={{ padding: "10px 12px 10px 16px", width: 44 }}>
        <Avatar name={c.name} size={34} />
      </td>

      {/* Name */}
      <td style={{ padding: "10px 16px", minWidth: 140 }}>
        <div>
          <Link
            to={`/candidate/${c.id}`}
            style={{
              fontWeight: 600, color: "var(--text-primary)",
              textDecoration: "none", fontFamily: "'Syne', sans-serif", fontSize: 13,
              transition: "color 0.15s",
            }}
            onMouseEnter={e => e.target.style.color = "var(--accent)"}
            onMouseLeave={e => e.target.style.color = "var(--text-primary)"}
          >
            {c.name}
          </Link>
          {c.linkedin_url && (
            <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer"
              style={{ marginLeft: 6, color: "#60a5fa", display: "inline-flex", verticalAlign: "middle" }}>
              <ExternalLink size={10} />
            </a>
          )}
          {c.salary_expectation_lpa && (
            <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "2px 0 0" }}>
              ₹{c.salary_expectation_lpa} LPA
            </p>
          )}
        </div>
      </td>

      {/* Skills */}
      <td style={{ padding: "10px 16px", maxWidth: 240 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {(c.skills || []).slice(0, 3).map((s, i) => (
            <span key={s} className={`skill-badge ${SKILL_COLORS[i % 5]}`} style={{ fontSize: 10 }}>{s}</span>
          ))}
          {c.skills?.length > 3 && (
            <span className="skill-badge skill-gray" style={{ fontSize: 10 }}>+{c.skills.length - 3}</span>
          )}
        </div>
      </td>

      {/* Level */}
      <td style={{ padding: "10px 16px", whiteSpace: "nowrap" }}>
        <ExpBadge years={c.experience_years ?? 0} />
        <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "3px 0 0" }}>
          {c.experience_years ?? 0}y
        </p>
      </td>

      {/* Education */}
      <td style={{ padding: "10px 16px", maxWidth: 140 }}>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{c.education || "—"}</span>
      </td>

      {/* Location */}
      <td style={{ padding: "10px 16px" }}>
        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.location || "—"}</span>
      </td>

      {/* Actions */}
      <td style={{ padding: "10px 16px", whiteSpace: "nowrap" }}>
        <div style={{ display: "flex", gap: 6 }}>
          <Link to={`/candidate/${c.id}`}>
            <button style={{
              display: "flex", alignItems: "center", gap: 4,
              padding: "5px 10px", borderRadius: 8,
              background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)",
              color: "var(--accent)", fontSize: 11, fontWeight: 600, cursor: "pointer",
              transition: "background 0.15s",
            }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(99,102,241,0.2)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(99,102,241,0.1)"}
            >
              <Eye size={11} /> View
            </button>
          </Link>
          {onDelete && (
            <button
              onClick={() => onDelete(c.id)}
              style={{
                width: 28, height: 28, borderRadius: 8,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.15)",
                color: "#ef4444", cursor: "pointer", transition: "background 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.18)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
            >
              <Trash2 size={11} />
            </button>
          )}
        </div>
      </td>
    </tr>
  );
}