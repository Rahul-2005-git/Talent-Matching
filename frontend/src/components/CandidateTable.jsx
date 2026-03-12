import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ExternalLink, Trash2, ChevronLeft, ChevronRight,
  Eye, UserX, ArrowUpDown, ArrowUp, ArrowDown,
  MapPin, Briefcase,
} from "lucide-react";

/* ─── Skill badge colours cycling through 6 variants ─── */
const BADGE_CYCLE = [
  "skill-blue","skill-violet","skill-green","skill-amber","skill-teal","skill-pink",
];

/* ─── Unique avatar colour per name ─── */
function Avatar({ name }) {
  const initials = (name || "??").split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();
  const hue      = name ? [...name].reduce((a,c) => a + c.charCodeAt(0), 0) % 360 : 200;
  return (
    <div
      className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0 select-none"
      style={{
        background: `linear-gradient(135deg, hsl(${hue},60%,55%) 0%, hsl(${(hue+40)%360},60%,50%) 100%)`,
        fontFamily: "'Outfit', sans-serif",
        boxShadow: `0 2px 8px hsl(${hue},50%,60%,0.35)`,
      }}
    >
      {initials}
    </div>
  );
}

/* ─── Experience pill ─── */
function LevelPill({ years }) {
  const map = [
    { max:  0, label: "Fresher",  cls: "skill-teal"   },
    { max:  2, label: "Junior",   cls: "skill-green"   },
    { max:  5, label: "Mid",      cls: "skill-blue"    },
    { max: 10, label: "Senior",   cls: "skill-violet"  },
    { max: 99, label: "Lead",     cls: "skill-pink"    },
  ];
  const { label, cls } = map.find(m => years <= m.max) || map[map.length-1];
  return <span className={`skill-badge ${cls}`}>{label}</span>;
}

/* ─── Sortable column header ─── */
function SortHeader({ label, col, active, dir, onSort }) {
  return (
    <th
      onClick={() => onSort(col)}
      className="px-5 py-3.5 text-left cursor-pointer select-none group"
      style={{ background: active ? "var(--accent-light)" : "#fafbff",
               borderBottom: "1.5px solid var(--border)" }}
    >
      <div className="flex items-center gap-1.5">
        <span style={{
          fontFamily: "'Outfit', sans-serif", fontSize: 11, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: "0.07em",
          color: active ? "var(--accent)" : "var(--text-muted)",
          transition: "color 0.15s",
        }}>
          {label}
        </span>
        <span style={{ color: active ? "var(--accent)" : "var(--text-placeholder)", transition: "color 0.15s" }}>
          {active ? (dir === "asc" ? <ArrowUp size={11}/> : <ArrowDown size={11}/>) : <ArrowUpDown size={11} className="opacity-0 group-hover:opacity-60" style={{transition:"opacity 0.15s"}}/>}
        </span>
      </div>
    </th>
  );
}

/* ─── Empty state ─── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5">
      <div className="w-20 h-20 rounded-3xl flex items-center justify-center relative"
           style={{ background: "linear-gradient(135deg, #eef2ff, #f5f3ff)" }}>
        <UserX size={32} style={{ color: "var(--accent)" }} />
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center">
          <span style={{ fontSize: 11 }}>!</span>
        </div>
      </div>
      <div className="text-center">
        <p className="font-bold text-base" style={{ fontFamily: "'Outfit',sans-serif", color: "var(--text-primary)" }}>
          No candidates found
        </p>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Try adjusting filters or upload a dataset to get started
        </p>
      </div>
    </div>
  );
}

export default function CandidateTable({
  candidates, total, page, pages, onPageChange, onDelete, loading,
}) {
  const [sortCol, setSortCol]   = useState("name");
  const [sortDir, setSortDir]   = useState("asc");
  const [hovered, setHovered]   = useState(null);
  const [deleting, setDeleting] = useState(null);

  /* Client-side sort of the current page */
  const sorted = [...(candidates || [])].sort((a, b) => {
    let va = a[sortCol] ?? ""; let vb = b[sortCol] ?? "";
    if (sortCol === "experience_years") { va = +va; vb = +vb; }
    else { va = String(va).toLowerCase(); vb = String(vb).toLowerCase(); }
    return sortDir === "asc" ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
  });

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("asc"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Remove this candidate from the pool?")) return;
    setDeleting(id);
    try { await onDelete(id); } finally { setDeleting(null); }
  };

  /* ── Loading skeleton ── */
  if (loading) {
    return (
      <div className="card overflow-hidden" style={{ animation: "fadeUp 0.3s ease" }}>
        <div style={{ background: "#fafbff", borderBottom: "1.5px solid var(--border)", padding: "12px 20px" }}>
          <div className="h-4 w-32 rounded-full" style={{ background: "var(--border)", animation: "pulse 1.5s infinite" }} />
        </div>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4"
               style={{ borderBottom: "1px solid var(--border-subtle)", animationDelay: `${i*80}ms`,
                        opacity: 1 - i * 0.12 }}>
            <div className="w-9 h-9 rounded-xl" style={{ background: "var(--border)", animation: "pulse 1.5s infinite" }} />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 rounded-full w-36" style={{ background: "var(--border)", animation: "pulse 1.5s infinite" }} />
              <div className="h-2.5 rounded-full w-24" style={{ background: "var(--border-subtle)", animation: "pulse 1.5s infinite" }} />
            </div>
            <div className="flex gap-1.5">
              {[48,64,40].map(w => (
                <div key={w} className="h-5 rounded-full" style={{ width: w, background: "var(--border-subtle)", animation: "pulse 1.5s infinite" }} />
              ))}
            </div>
          </div>
        ))}
        <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }`}</style>
      </div>
    );
  }

  if (!candidates?.length) {
    return <div className="card"><EmptyState /></div>;
  }

  return (
    <div className="card overflow-hidden" style={{ animation: "fadeUp 0.3s ease" }}>
      {/* Table info bar */}
      <div className="flex items-center justify-between px-5 py-3"
           style={{ background: "#fafbff", borderBottom: "1.5px solid var(--border)" }}>
        <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
          Showing <strong style={{ color: "var(--text-primary)" }}>{sorted.length}</strong> of{" "}
          <strong style={{ color: "var(--text-primary)" }}>{total.toLocaleString()}</strong> candidates
        </p>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Click column headers to sort
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr>
              <SortHeader label="Candidate"  col="name"             active={sortCol==="name"}             dir={sortDir} onSort={handleSort} />
              <th className="px-5 py-3.5 text-left" style={{ background:"#fafbff", borderBottom:"1.5px solid var(--border)", fontFamily:"'Outfit',sans-serif", fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.07em", color:"var(--text-muted)" }}>Skills</th>
              <SortHeader label="Level"      col="experience_years"  active={sortCol==="experience_years"} dir={sortDir} onSort={handleSort} />
              <SortHeader label="Education"  col="education"         active={sortCol==="education"}        dir={sortDir} onSort={handleSort} />
              <SortHeader label="Location"   col="location"          active={sortCol==="location"}         dir={sortDir} onSort={handleSort} />
              <th className="px-5 py-3.5" style={{ background:"#fafbff", borderBottom:"1.5px solid var(--border)" }} />
            </tr>
          </thead>
          <tbody>
            {sorted.map((c, i) => {
              const isHovered  = hovered  === c.id;
              const isDeleting = deleting === c.id;
              return (
                <tr
                  key={c.id || i}
                  onMouseEnter={() => setHovered(c.id)}
                  onMouseLeave={() => setHovered(null)}
                  style={{
                    borderBottom: "1px solid var(--border-subtle)",
                    background: isHovered ? "#f8faff" : "#fff",
                    transition: "background 0.15s ease",
                    opacity: isDeleting ? 0.45 : 1,
                  }}
                >
                  {/* ── Candidate ── */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} />
                      <div>
                        <Link
                          to={`/candidate/${c.id}`}
                          className="font-bold text-sm hover:underline"
                          style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-primary)",
                                   textDecorationColor:"var(--accent)" }}
                        >
                          {c.name}
                        </Link>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs" style={{ color:"var(--text-muted)" }}>
                            {c.experience_years ?? 0} yr{c.experience_years !== 1 ? "s" : ""}
                          </span>
                          {c.linkedin_url && (
                            <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer"
                               className="inline-flex items-center gap-0.5 text-xs font-semibold transition-colors hover:underline"
                               style={{ color:"var(--accent)" }}>
                              <ExternalLink size={10} /> LinkedIn
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* ── Skills ── */}
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1 max-w-[230px]">
                      {(c.skills || []).slice(0, 3).map((s, si) => (
                        <span key={s} className={`skill-badge ${BADGE_CYCLE[si % BADGE_CYCLE.length]}`}>{s}</span>
                      ))}
                      {(c.skills?.length ?? 0) > 3 && (
                        <span className="skill-badge skill-gray">+{c.skills.length - 3}</span>
                      )}
                    </div>
                  </td>

                  {/* ── Level ── */}
                  <td className="px-5 py-3.5">
                    <LevelPill years={c.experience_years ?? 0} />
                  </td>

                  {/* ── Education ── */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <Briefcase size={11} style={{ color:"var(--text-placeholder)", flexShrink:0 }} />
                      <span className="text-xs" style={{ color:"var(--text-secondary)" }}>
                        {c.education || "—"}
                      </span>
                    </div>
                  </td>

                  {/* ── Location ── */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <MapPin size={11} style={{ color:"var(--text-placeholder)", flexShrink:0 }} />
                      <span className="text-xs" style={{ color:"var(--text-muted)" }}>
                        {c.location || "—"}
                      </span>
                    </div>
                  </td>

                  {/* ── Actions ── */}
                  <td className="px-5 py-3.5">
                    <div
                      className="flex gap-1.5 justify-end"
                      style={{ opacity: isHovered ? 1 : 0, transition: "opacity 0.2s ease" }}
                    >
                      <Link to={`/candidate/${c.id}`}>
                        <button
                          className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all"
                          style={{ background:"var(--accent-light)", color:"var(--accent)",
                                   fontFamily:"'Outfit',sans-serif", border:"1px solid #c7d2fe" }}
                        >
                          <Eye size={12} /> View
                        </button>
                      </Link>
                      {onDelete && (
                        <button
                          onClick={() => handleDelete(c.id)}
                          disabled={isDeleting}
                          className="flex items-center justify-center w-7 h-7 rounded-lg transition-all"
                          style={{ background:"#fff1f2", color:"#e11d48",
                                   border:"1px solid #fecdd3" }}
                          title="Remove candidate"
                        >
                          {isDeleting
                            ? <div className="w-3 h-3 border-2 border-rose-300 border-t-rose-500 rounded-full animate-spin"/>
                            : <Trash2 size={12} />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {pages > 1 && (
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderTop: "1.5px solid var(--border)", background: "#fafbff" }}
        >
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Page <strong style={{ color:"var(--text-primary)" }}>{page}</strong> of{" "}
            <strong style={{ color:"var(--text-primary)" }}>{pages}</strong> ·{" "}
            {total.toLocaleString()} total candidates
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(page - 1)} disabled={page <= 1}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all disabled:opacity-30"
              style={{ background:"#fff", border:"1.5px solid var(--border)", color:"var(--text-secondary)",
                       fontFamily:"'Outfit',sans-serif" }}
            >
              <ChevronLeft size={13} /> Prev
            </button>

            {/* Page number pills */}
            <div className="flex gap-1">
              {[...Array(Math.min(pages, 5))].map((_, i) => {
                const pg = i + Math.max(1, page - 2);
                if (pg > pages) return null;
                return (
                  <button
                    key={pg} onClick={() => onPageChange(pg)}
                    className="w-7 h-7 rounded-lg text-xs font-bold transition-all"
                    style={{
                      fontFamily: "'Outfit',sans-serif",
                      background: pg === page ? "var(--accent-gradient)" : "#fff",
                      color:      pg === page ? "#fff" : "var(--text-secondary)",
                      border:     pg === page ? "none" : "1.5px solid var(--border)",
                      boxShadow:  pg === page ? "0 2px 8px rgba(99,102,241,0.35)" : "none",
                    }}
                  >
                    {pg}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => onPageChange(page + 1)} disabled={page >= pages}
              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition-all disabled:opacity-30"
              style={{ background:"#fff", border:"1.5px solid var(--border)", color:"var(--text-secondary)",
                       fontFamily:"'Outfit',sans-serif" }}
            >
              Next <ChevronRight size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
