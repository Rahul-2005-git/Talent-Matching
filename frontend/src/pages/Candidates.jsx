import { useEffect, useState, useRef, useCallback } from "react";
import {
  Upload, Search, Filter, RefreshCw, X,
  LayoutGrid, List, Users, CloudUpload, ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";
import CandidateTable from "../components/CandidateTable";
import { getCandidates, deleteCandidate, uploadDataset } from "../services/api";

const SKILL_OPTIONS = [
  "React", "Python", "Java", "Node.js", "SQL", "Machine Learning",
  "AWS", "Docker", "Kubernetes", "JavaScript", "TypeScript", "Spring Boot",
];

const EXP_OPTIONS = [
  { label: "Any Experience", value: "" },
  { label: "0–2 years",      value: "0-2" },
  { label: "3–5 years",      value: "3-5" },
  { label: "6–10 years",     value: "6-10" },
  { label: "10+ years",      value: "10+" },
];

/* ─── Upload Zone ───────────────────────────────────────────────────────────── */
function UploadZone({ onFile, uploading }) {
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  const handle = (file) => {
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (!["json", "csv"].includes(ext)) { toast.error("Only .json or .csv files accepted"); return; }
    onFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false);
    handle(e.dataTransfer.files?.[0]);
  };

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => fileRef.current?.click()}
      style={{
        border: `2px dashed ${dragging ? "var(--accent)" : "var(--border)"}`,
        borderRadius: 16,
        padding: "28px 20px",
        display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
        cursor: "pointer",
        background: dragging ? "rgba(99,102,241,0.06)" : "var(--card-bg)",
        backdropFilter: "blur(12px)",
        transition: "all 0.2s ease",
        textAlign: "center",
      }}
    >
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: dragging ? "rgba(99,102,241,0.2)" : "var(--card-hover)",
        transition: "background 0.2s",
      }}>
        {uploading
          ? <RefreshCw size={20} style={{ color: "var(--accent)", animation: "spin 1s linear infinite" }} />
          : <CloudUpload size={20} style={{ color: dragging ? "var(--accent)" : "var(--text-muted)" }} />
        }
      </div>
      <div>
        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
          {uploading ? "Importing…" : dragging ? "Drop it!" : "Upload Dataset"}
        </p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "3px 0 0" }}>
          Drag & drop or click · JSON, CSV
        </p>
      </div>
      <input ref={fileRef} type="file" accept=".json,.csv" style={{ display: "none" }}
        onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

/* ─── Filter Chip ───────────────────────────────────────────────────────────── */
function Chip({ label, onRemove }) {
  return (
    <div style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "3px 10px", borderRadius: 99,
      background: "rgba(99,102,241,0.15)",
      border: "1px solid rgba(99,102,241,0.3)",
      color: "var(--accent)", fontSize: 12, fontWeight: 600,
      animation: "chipIn 0.2s ease",
    }}>
      {label}
      <button onClick={onRemove} style={{
        background: "none", border: "none", cursor: "pointer",
        color: "var(--accent)", padding: 0, display: "flex", marginLeft: 1,
      }}>
        <X size={11} />
      </button>
      <style>{`@keyframes chipIn { from { opacity:0; transform:scale(0.85); } to { opacity:1; transform:scale(1); } }`}</style>
    </div>
  );
}

/* ─── Stat Badge ─────────────────────────────────────────────────────────────── */
function StatBadge({ icon: Icon, value, label, color }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "10px 16px", borderRadius: 12,
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      backdropFilter: "blur(12px)", flex: "1 1 120px",
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 9, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: color + "22",
      }}>
        <Icon size={15} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 16, fontWeight: 800, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif", lineHeight: 1 }}>
          {value}
        </p>
        <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "2px 0 0" }}>{label}</p>
      </div>
    </div>
  );
}

/* ─── Skill Dropdown ─────────────────────────────────────────────────────────── */
function SkillDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: "flex", alignItems: "center", gap: 7,
          padding: "8px 12px", borderRadius: 10,
          background: value ? "rgba(99,102,241,0.12)" : "var(--card-bg)",
          border: `1px solid ${value ? "rgba(99,102,241,0.4)" : "var(--border)"}`,
          color: value ? "var(--accent)" : "var(--text-secondary)",
          fontSize: 13, fontWeight: 500, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif",
          transition: "all 0.2s",
          whiteSpace: "nowrap",
        }}
      >
        <Filter size={13} />
        {value || "Filter by Skill"}
        <ChevronDown size={12} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", left: 0,
          background: "var(--card-bg)", border: "1px solid var(--glass-border)",
          borderRadius: 12, overflow: "hidden", zIndex: 50,
          backdropFilter: "blur(20px)", boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
          minWidth: 180, animation: "dropDown 0.18s ease",
        }}>
          <button
            onClick={() => { onChange(""); setOpen(false); }}
            style={{
              width: "100%", padding: "9px 14px", background: !value ? "rgba(99,102,241,0.1)" : "none",
              border: "none", textAlign: "left", fontSize: 12,
              color: !value ? "var(--accent)" : "var(--text-muted)",
              cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            }}
            onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
            onMouseLeave={e => e.currentTarget.style.background = !value ? "rgba(99,102,241,0.1)" : "none"}
          >
            All Skills
          </button>
          {SKILL_OPTIONS.map(s => (
            <button
              key={s}
              onClick={() => { onChange(s); setOpen(false); }}
              style={{
                width: "100%", padding: "9px 14px",
                background: value === s ? "rgba(99,102,241,0.1)" : "none",
                border: "none", textAlign: "left", fontSize: 12,
                color: value === s ? "var(--accent)" : "var(--text-secondary)",
                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
              onMouseLeave={e => e.currentTarget.style.background = value === s ? "rgba(99,102,241,0.1)" : "none"}
            >
              {s}
            </button>
          ))}
        </div>
      )}
      <style>{`@keyframes dropDown { from { opacity:0; transform:translateY(-6px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  );
}

/* ─── Exp Dropdown ─────────────────────────────────────────────────────────── */
function ExpDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const current = EXP_OPTIONS.find(o => o.value === value) || EXP_OPTIONS[0];

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: "flex", alignItems: "center", gap: 7,
          padding: "8px 12px", borderRadius: 10,
          background: value ? "rgba(6,182,212,0.12)" : "var(--card-bg)",
          border: `1px solid ${value ? "rgba(6,182,212,0.4)" : "var(--border)"}`,
          color: value ? "#06b6d4" : "var(--text-secondary)",
          fontSize: 13, fontWeight: 500, cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif",
          transition: "all 0.2s", whiteSpace: "nowrap",
        }}
      >
        {current.label}
        <ChevronDown size={12} style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
      </button>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 6px)", left: 0,
          background: "var(--card-bg)", border: "1px solid var(--glass-border)",
          borderRadius: 12, overflow: "hidden", zIndex: 50,
          backdropFilter: "blur(20px)", boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
          minWidth: 160, animation: "dropDown 0.18s ease",
        }}>
          {EXP_OPTIONS.map(o => (
            <button
              key={o.value}
              onClick={() => { onChange(o.value); setOpen(false); }}
              style={{
                width: "100%", padding: "9px 14px",
                background: value === o.value ? "rgba(6,182,212,0.1)" : "none",
                border: "none", textAlign: "left", fontSize: 12,
                color: value === o.value ? "#06b6d4" : "var(--text-secondary)",
                cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "var(--card-hover)"}
              onMouseLeave={e => e.currentTarget.style.background = value === o.value ? "rgba(6,182,212,0.1)" : "none"}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────────────────────── */
export default function Candidates() {
  const [candidates, setCandidates]   = useState([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [pages, setPages]             = useState(1);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState("");
  const [skill, setSkill]             = useState("");
  const [expFilter, setExpFilter]     = useState("");
  const [uploading, setUploading]     = useState(false);
  const [view, setView]               = useState("table");   // "table" | "grid"
  const [showUpload, setShowUpload]   = useState(false);
  const [selected, setSelected]       = useState(new Set());
  const [searchDraft, setSearchDraft] = useState("");

  const fetch = useCallback((pg = 1, s = search, sk = skill, exp = expFilter) => {
    setLoading(true);
    getCandidates({ page: pg, limit: 20, search: s, skill: sk })
      .then(data => { setCandidates(data.candidates); setTotal(data.total); setPages(data.pages); })
      .catch(err => toast.error(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetch(1, "", "", ""); }, []);

  const doSearch = () => {
    setSearch(searchDraft); setPage(1);
    fetch(1, searchDraft, skill, expFilter);
  };

  const clearSearch = () => {
    setSearchDraft(""); setSearch(""); setPage(1);
    fetch(1, "", skill, expFilter);
  };

  const changeSkill = (val) => { setSkill(val); setPage(1); fetch(1, search, val, expFilter); };
  const changeExp   = (val) => { setExpFilter(val); setPage(1); fetch(1, search, skill, val); };

  const clearAll = () => {
    setSearchDraft(""); setSearch(""); setSkill(""); setExpFilter(""); setPage(1);
    fetch(1, "", "", "");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this candidate?")) return;
    try { await deleteCandidate(id); toast.success("Candidate deleted"); fetch(page, search, skill, expFilter); }
    catch (err) { toast.error(err.message); }
  };

  const handleFile = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const res = await uploadDataset(formData);
      toast.success(res.message || `Imported ${res.inserted} candidates`);
      setShowUpload(false); clearAll();
    } catch (err) { toast.error(err.message); }
    finally { setUploading(false); }
  };

  const activeFilters = [
    search  && { key: "search",  label: `"${search}"`,  clear: clearSearch },
    skill   && { key: "skill",   label: skill,           clear: () => changeSkill("") },
    expFilter && { key: "exp",   label: EXP_OPTIONS.find(o => o.value === expFilter)?.label, clear: () => changeExp("") },
  ].filter(Boolean);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1100, margin: "0 auto" }}>

      {/* ── Header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div>
          <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--accent)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
            Talent Pool
          </p>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: "var(--text-primary)", margin: "4px 0 0", fontFamily: "'Syne', sans-serif" }}>
            Candidates
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 0" }}>
            {total.toLocaleString()} profiles in database
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {/* Refresh */}
          <button
            onClick={() => fetch(page, search, skill, expFilter)}
            title="Refresh"
            style={{
              width: 36, height: 36, borderRadius: 10,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: "var(--card-bg)", border: "1px solid var(--border)",
              color: "var(--text-muted)", cursor: "pointer", transition: "all 0.2s",
            }}
            onMouseEnter={e => { e.currentTarget.style.color = "var(--text-primary)"; e.currentTarget.style.borderColor = "var(--accent)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "var(--text-muted)";    e.currentTarget.style.borderColor = "var(--border)"; }}
          >
            <RefreshCw size={15} />
          </button>

          {/* View toggle */}
          <div style={{
            display: "flex", background: "var(--card-bg)", border: "1px solid var(--border)",
            borderRadius: 10, overflow: "hidden",
          }}>
            {[
              { key: "table", icon: List },
              { key: "grid",  icon: LayoutGrid },
            ].map(({ key, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setView(key)}
                style={{
                  width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
                  background: view === key ? "var(--accent-gradient)" : "transparent",
                  border: "none", cursor: "pointer", transition: "background 0.2s",
                  color: view === key ? "#fff" : "var(--text-muted)",
                }}
              >
                <Icon size={15} />
              </button>
            ))}
          </div>

          {/* Upload toggle */}
          <button
            onClick={() => setShowUpload(v => !v)}
            className="btn-primary"
            style={{ gap: 7 }}
          >
            <Upload size={15} />
            Upload Dataset
          </button>
        </div>
      </div>

      {/* ── Upload Zone (collapsible) ── */}
      {showUpload && (
        <div style={{ animation: "fadeSlide 0.25s ease" }}>
          <UploadZone onFile={handleFile} uploading={uploading} />
        </div>
      )}

      {/* ── Stat Badges ── */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <StatBadge icon={Users} value={total.toLocaleString()} label="Total Candidates" color="#6366f1" />
        <StatBadge icon={Filter} value={candidates.length} label="Showing" color="#8b5cf6" />
        <StatBadge icon={Search} value={pages} label="Pages" color="#06b6d4" />
      </div>

      {/* ── Search + Filters ── */}
      <div style={{
        display: "flex", flexWrap: "wrap", gap: 10,
        padding: "14px 16px", borderRadius: 14,
        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
        backdropFilter: "blur(12px)", alignItems: "center",
      }}>
        {/* Search input */}
        <div style={{ position: "relative", flex: "1 1 200px", minWidth: 160 }}>
          <Search size={14} style={{
            position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
            color: "var(--text-muted)", pointerEvents: "none",
          }} />
          <input
            value={searchDraft}
            onChange={e => setSearchDraft(e.target.value)}
            onKeyDown={e => e.key === "Enter" && doSearch()}
            placeholder="Search by name…"
            style={{
              width: "100%", padding: "8px 32px 8px 34px", borderRadius: 10,
              background: "var(--card-hover)", border: "1px solid var(--border)",
              color: "var(--text-primary)", fontSize: 13,
              fontFamily: "'DM Sans', sans-serif", outline: "none",
              transition: "border-color 0.2s",
            }}
            onFocus={e => e.target.style.borderColor = "var(--accent)"}
            onBlur={e  => e.target.style.borderColor = "var(--border)"}
          />
          {searchDraft && (
            <button onClick={clearSearch} style={{
              position: "absolute", right: 9, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", padding: 0,
            }}><X size={13} /></button>
          )}
        </div>

        {/* Search button */}
        <button onClick={doSearch} className="btn-primary" style={{ padding: "8px 16px", flexShrink: 0 }}>
          Search
        </button>

        {/* Skill dropdown */}
        <SkillDropdown value={skill} onChange={changeSkill} />

        {/* Exp dropdown */}
        <ExpDropdown value={expFilter} onChange={changeExp} />

        {/* Clear all */}
        {activeFilters.length > 0 && (
          <button
            onClick={clearAll}
            style={{
              display: "flex", alignItems: "center", gap: 5,
              padding: "8px 12px", borderRadius: 10, flexShrink: 0,
              background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)",
              color: "#ef4444", fontSize: 12, cursor: "pointer", fontWeight: 500,
            }}
          >
            <X size={12} /> Clear all
          </button>
        )}
      </div>

      {/* ── Active Filter Chips ── */}
      {activeFilters.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 11, color: "var(--text-muted)", marginRight: 2 }}>Active:</span>
          {activeFilters.map(f => (
            <Chip key={f.key} label={f.label} onRemove={f.clear} />
          ))}
        </div>
      )}

      {/* ── Table ── */}
      <CandidateTable
        candidates={candidates}
        total={total}
        page={page}
        pages={pages}
        loading={loading}
        view={view}
        selected={selected}
        onSelect={setSelected}
        onPageChange={(p) => { setPage(p); fetch(p, search, skill, expFilter); }}
        onDelete={handleDelete}
      />

      <style>{`
        @keyframes fadeSlide { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}