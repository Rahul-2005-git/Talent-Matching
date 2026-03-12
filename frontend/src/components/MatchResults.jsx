import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Eye, Zap, ChevronDown, ChevronUp, Search, SlidersHorizontal } from "lucide-react";

/* ─── Score helpers ─── */
function scoreTheme(s) {
  if (s >= 80) return { label:"Excellent", text:"#059669", bg:"#f0fdf4", border:"#bbf7d0", bar:"linear-gradient(90deg,#22c55e,#16a34a)" };
  if (s >= 60) return { label:"Good",      text:"#2563eb", bg:"#eff6ff", border:"#bfdbfe", bar:"linear-gradient(90deg,#3b82f6,#2563eb)" };
  if (s >= 40) return { label:"Fair",      text:"#b45309", bg:"#fffbeb", border:"#fde68a", bar:"linear-gradient(90deg,#f59e0b,#d97706)" };
  return               { label:"Weak",     text:"#e11d48", bg:"#fff1f2", border:"#fecdd3", bar:"linear-gradient(90deg,#f43f5e,#e11d48)" };
}

/* ─── Animated score bar ─── */
function ScoreBar({ score, animate }) {
  const theme = scoreTheme(score);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    if (animate) {
      const t = setTimeout(() => setWidth(score), 120);
      return () => clearTimeout(t);
    } else {
      setWidth(score);
    }
  }, [score, animate]);

  return (
    <div className="flex items-center gap-3 min-w-[170px]">
      <div className="flex-1 h-2 rounded-full overflow-hidden"
           style={{ background: theme.bg, border:`1px solid ${theme.border}` }}>
        <div
          style={{
            height: "100%", borderRadius: 99,
            width: `${width}%`,
            background: theme.bar,
            transition: "width 0.9s cubic-bezier(0.4,0,0.2,1)",
            boxShadow: `0 0 6px ${theme.text}40`,
          }}
        />
      </div>
      <span className="text-sm font-extrabold w-11 text-right"
            style={{ fontFamily:"'Outfit',sans-serif", color:theme.text }}>
        {score}%
      </span>
    </div>
  );
}

/* ─── Rank badge ─── */
function RankBadge({ rank }) {
  const medals = { 1:"🥇", 2:"🥈", 3:"🥉" };
  if (medals[rank]) {
    return (
      <div className="flex flex-col items-center gap-0.5">
        <span style={{ fontSize:22, lineHeight:1 }}>{medals[rank]}</span>
        <span className="text-xs font-bold" style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-muted)" }}>#{rank}</span>
      </div>
    );
  }
  return (
    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
         style={{ background:"var(--page-bg)", border:"1.5px solid var(--border)" }}>
      <span className="text-xs font-bold" style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-muted)" }}>
        {rank}
      </span>
    </div>
  );
}

/* ─── Breakdown drawer ─── */
const BREAKDOWN_META = {
  skill:        { label:"Skill Match",     color:"#6366f1", icon:"💡" },
  experience:   { label:"Experience",      color:"#0891b2", icon:"⏱️" },
  project:      { label:"Projects",        color:"#059669", icon:"📁" },
  education:    { label:"Education",       color:"#d97706", icon:"🎓" },
  certification:{ label:"Certifications",  color:"#e11d48", icon:"🏅" },
};

function BreakdownPanel({ breakdown, visible }) {
  const [heights, setHeights] = useState({});

  useEffect(() => {
    if (visible) {
      const t = {};
      Object.entries(breakdown || {}).forEach(([k,v]) => {
        setTimeout(() => setHeights(p => ({...p, [k]: v.raw_score})), 100);
      });
    } else {
      setHeights({});
    }
  }, [visible, breakdown]);

  if (!breakdown) return null;
  return (
    <div
      style={{
        maxHeight: visible ? 200 : 0,
        overflow: "hidden",
        transition: "max-height 0.35s cubic-bezier(0.4,0,0.2,1)",
      }}
    >
      <div className="grid grid-cols-5 gap-2 px-5 pb-4 pt-3"
           style={{ background:"linear-gradient(to bottom, #fafbff, #f4f6fb)", borderTop:"1px dashed var(--border)" }}>
        {Object.entries(breakdown).map(([key, val]) => {
          const meta = BREAKDOWN_META[key] || { label:key, color:"#6366f1", icon:"•" };
          const w    = heights[key] ?? 0;
          return (
            <div key={key} className="flex flex-col items-center gap-1.5">
              <span style={{ fontSize:16 }}>{meta.icon}</span>
              <div className="w-full h-1.5 rounded-full overflow-hidden"
                   style={{ background:"var(--border)" }}>
                <div style={{
                  height:"100%", borderRadius:99,
                  width:`${w}%`, background:meta.color,
                  transition:"width 0.7s cubic-bezier(0.4,0,0.2,1)",
                }} />
              </div>
              <span className="text-xs font-bold" style={{ color:meta.color, fontFamily:"'Outfit',sans-serif" }}>
                {val.raw_score}%
              </span>
              <span className="text-xs text-center leading-tight" style={{ color:"var(--text-muted)", fontSize:10 }}>
                {meta.label}
              </span>
              <span className="text-xs" style={{ color:"var(--text-placeholder)", fontSize:10 }}>
                ×{val.weight}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── Skill badge colours ─── */
const BADGE_CYCLE = ["skill-blue","skill-violet","skill-teal","skill-green","skill-amber"];

/* ─── Empty state ─── */
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-5">
      <div className="relative">
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center"
             style={{ background:"linear-gradient(135deg,#eef2ff,#f5f3ff)" }}>
          <Zap size={32} style={{ color:"var(--accent)" }} />
        </div>
        <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-white text-sm"
             style={{ background:"var(--accent-gradient)" }}>→</div>
      </div>
      <div className="text-center">
        <p className="font-bold text-base" style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-primary)" }}>
          Ready to find top talent
        </p>
        <p className="text-sm mt-1" style={{ color:"var(--text-muted)" }}>
          Select a role above and click Run Matching to rank all candidates
        </p>
      </div>
    </div>
  );
}

export default function MatchResults({ results, loading }) {
  const [expanded,   setExpanded]   = useState(null);
  const [filterQ,    setFilterQ]    = useState("");
  const [minScore,   setMinScore]   = useState(0);
  const [animated,   setAnimated]   = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const didAnimate = useRef(false);

  /* Trigger bar animations once on first render with data */
  useEffect(() => {
    if (results?.length && !didAnimate.current) {
      didAnimate.current = true;
      setAnimated(true);
    }
  }, [results]);

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="card overflow-hidden">
        <div className="flex items-center justify-center flex-col gap-4 py-20">
          <div className="relative w-14 h-14">
            <div className="loading-spinner w-14 h-14" style={{ borderWidth:4 }} />
            <Zap size={18} className="absolute inset-0 m-auto" style={{ color:"var(--accent)" }} />
          </div>
          <div className="text-center">
            <p className="font-bold" style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-primary)" }}>
              Analysing candidates…
            </p>
            <p className="text-xs mt-1" style={{ color:"var(--text-muted)" }}>
              Running weighted match algorithm
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!results?.length) return <div className="card"><EmptyState /></div>;

  /* Filter */
  const filtered = results.filter(r =>
    r.final_score >= minScore &&
    (filterQ === "" || r.candidate_name?.toLowerCase().includes(filterQ.toLowerCase()))
  );

  return (
    <div className="card overflow-hidden" style={{ animation:"fadeUp 0.3s ease" }}>

      {/* ── Top bar ── */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
           style={{ background:"#fafbff", borderBottom:"1.5px solid var(--border)" }}>
        <div>
          <p className="font-bold text-sm" style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-primary)" }}>
            {filtered.length} candidates ranked
          </p>
          <p className="text-xs mt-0.5" style={{ color:"var(--text-muted)" }}>
            Click any row to see detailed score breakdown
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Inline search */}
          <div className="search-wrap" style={{ minWidth:180 }}>
            <Search size={13} style={{ color:"var(--text-muted)", flexShrink:0 }} />
            <input value={filterQ} onChange={e => setFilterQ(e.target.value)}
              placeholder="Filter results…" style={{ fontSize:12.5 }} />
          </div>

          {/* Min score filter toggle */}
          <button
            onClick={() => setShowFilter(s => !s)}
            className="btn-icon"
            style={{ borderColor: showFilter ? "var(--accent)" : undefined,
                     background:  showFilter ? "var(--accent-light)" : undefined,
                     color:       showFilter ? "var(--accent)" : undefined }}
            title="Filter by score"
          >
            <SlidersHorizontal size={14} />
          </button>
        </div>
      </div>

      {/* ── Min score filter ── */}
      {showFilter && (
        <div className="flex items-center gap-4 px-5 py-3"
             style={{ background:"var(--accent-light)", borderBottom:"1px solid #c7d2fe",
                      animation:"fadeUp 0.2s ease" }}>
          <label className="text-xs font-bold" style={{ fontFamily:"'Outfit',sans-serif", color:"var(--accent)", whiteSpace:"nowrap" }}>
            Min Score: <span style={{ fontSize:14 }}>{minScore}%</span>
          </label>
          <input type="range" min={0} max={90} step={10} value={minScore}
            onChange={e => setMinScore(+e.target.value)}
            className="flex-1" style={{ accentColor:"var(--accent)" }} />
          <div className="flex gap-1">
            {[0,40,60,80].map(v => (
              <button key={v} onClick={() => setMinScore(v)}
                className="text-xs font-bold px-2 py-1 rounded-md transition-all"
                style={{ background: minScore===v ? "var(--accent)" : "#fff",
                         color: minScore===v ? "#fff" : "var(--accent)",
                         border:"1px solid #c7d2fe",
                         fontFamily:"'Outfit',sans-serif" }}>
                ≥{v}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Table ── */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ background:"#fafbff", borderBottom:"1.5px solid var(--border)" }}>
              {["Rank","Candidate","Skills","Exp","Match Score",""].map(h => (
                <th key={h} className="px-5 py-3 text-left"
                  style={{ fontFamily:"'Outfit',sans-serif", fontSize:11, fontWeight:700,
                    textTransform:"uppercase", letterSpacing:"0.07em", color:"var(--text-muted)" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((r, i) => {
              const theme     = scoreTheme(r.final_score);
              const isOpen    = expanded === r.candidate_id;

              return (
                <>
                  <tr
                    key={`row-${r.candidate_id}-${i}`}
                    onClick={() => setExpanded(isOpen ? null : r.candidate_id)}
                    style={{
                      borderBottom: isOpen ? "none" : "1px solid var(--border-subtle)",
                      background:   isOpen ? "#fafbff" : "#fff",
                      cursor:       "pointer",
                      transition:   "background 0.15s ease",
                    }}
                    onMouseEnter={e => { if (!isOpen) e.currentTarget.style.background="#f8faff"; }}
                    onMouseLeave={e => { if (!isOpen) e.currentTarget.style.background="#fff"; }}
                  >
                    {/* Rank */}
                    <td className="px-5 py-3.5" style={{ width:60 }}>
                      <RankBadge rank={r.rank} />
                    </td>

                    {/* Candidate */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        {/* Score colour stripe */}
                        <div className="w-1 h-10 rounded-full flex-shrink-0"
                             style={{ background:theme.bar }} />
                        <div>
                          <p className="font-bold text-sm"
                             style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-primary)" }}>
                            {r.candidate_name}
                          </p>
                          <p className="text-xs mt-0.5" style={{ color:"var(--text-muted)" }}>
                            {r.education}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Skills */}
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1 max-w-[190px]">
                        {(r.skills || []).slice(0,3).map((s,si) => (
                          <span key={s} className={`skill-badge ${BADGE_CYCLE[si%BADGE_CYCLE.length]}`}>{s}</span>
                        ))}
                        {(r.skills?.length??0) > 3 && (
                          <span className="skill-badge skill-gray">+{r.skills.length-3}</span>
                        )}
                      </div>
                    </td>

                    {/* Experience */}
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-sm"
                            style={{ fontFamily:"'Outfit',sans-serif", color:"var(--text-secondary)" }}>
                        {r.experience_years}y
                      </span>
                    </td>

                    {/* Score bar + label */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full flex-shrink-0"
                              style={{ background:theme.bg, color:theme.text, border:`1px solid ${theme.border}`,
                                       fontFamily:"'Outfit',sans-serif" }}>
                          {theme.label}
                        </span>
                        <ScoreBar score={r.final_score} animate={animated} />
                      </div>
                    </td>

                    {/* Toggle + view */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2 justify-end">
                        <Link to={`/candidate/${r.candidate_id}`}
                          onClick={e => e.stopPropagation()}>
                          <button
                            className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-lg transition-all"
                            style={{ background:"var(--accent-light)", color:"var(--accent)",
                                     fontFamily:"'Outfit',sans-serif", border:"1px solid #c7d2fe" }}
                          >
                            <Eye size={11} /> View
                          </button>
                        </Link>
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                             style={{ background: isOpen ? "var(--accent-light)" : "var(--page-bg)",
                                      border:"1.5px solid var(--border)" }}>
                          {isOpen
                            ? <ChevronUp size={12} style={{ color:"var(--accent)" }} />
                            : <ChevronDown size={12} style={{ color:"var(--text-muted)" }} />}
                        </div>
                      </div>
                    </td>
                  </tr>

                  {/* ── Breakdown drawer row ── */}
                  <tr key={`breakdown-${r.candidate_id}-${i}`}
                      style={{ borderBottom: isOpen ? "1px solid var(--border-subtle)" : "none" }}>
                    <td colSpan={6} style={{ padding:0 }}>
                      <BreakdownPanel breakdown={r.breakdown} visible={isOpen} />
                    </td>
                  </tr>
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ── No filter results ── */}
      {filtered.length === 0 && results.length > 0 && (
        <div className="flex flex-col items-center py-10 gap-2">
          <p style={{ color:"var(--text-muted)" }} className="text-sm">
            No results match your filters.
          </p>
          <button onClick={() => { setMinScore(0); setFilterQ(""); }}
            className="btn-ghost text-xs">Clear filters</button>
        </div>
      )}
    </div>
  );
}
