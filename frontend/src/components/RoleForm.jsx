import { useState, useRef } from "react";
import { X, Plus, ChevronDown, Check, Loader2 } from "lucide-react";

/* ─── Preset data ─── */
const PRESET_SKILLS = {
  "Frontend":  ["React","Vue.js","Angular","TypeScript","JavaScript","HTML","CSS","Tailwind CSS","Next.js","Redux"],
  "Backend":   ["Python","Java","Node.js","Spring Boot","Django","Express.js","Go","REST API","GraphQL","FastAPI"],
  "Database":  ["SQL","PostgreSQL","MySQL","MongoDB","Redis","Elasticsearch","Firebase","DynamoDB"],
  "DevOps":    ["Docker","Kubernetes","AWS","Azure","GCP","CI/CD","Terraform","Linux","Git","GitHub Actions"],
  "Data / ML": ["Machine Learning","TensorFlow","PyTorch","Pandas","NumPy","Scikit-learn","Power BI","Spark","NLP","Deep Learning"],
  "Mobile":    ["React Native","Flutter","Android","iOS","Swift","Kotlin"],
};

const PRESET_EDUCATION = ["B.Tech","B.E.","BCA","B.Sc (CS)","MCA","M.Tech","M.Sc","MBA","Ph.D"];

const WEIGHT_META = {
  skill:        { label:"Skill Match",    icon:"💡", color:"#6366f1", desc:"How many required skills the candidate has" },
  experience:   { label:"Experience",     icon:"⏱️", color:"#0891b2", desc:"Years of experience vs. required range"     },
  project:      { label:"Projects",       icon:"📁", color:"#059669", desc:"Number and relevance of past projects"      },
  education:    { label:"Education",      icon:"🎓", color:"#d97706", desc:"Qualification level match"                  },
  certification:{ label:"Certifications", icon:"🏅", color:"#e11d48", desc:"Preferred certification matches"            },
};

const DEFAULT_WEIGHTS = { skill:40, experience:20, project:20, education:10, certification:10 };

/* ─── Skill chip with toggle ─── */
function SkillChip({ skill, selected, onClick }) {
  return (
    <button type="button" onClick={() => onClick(skill)}
      className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-full transition-all select-none"
      style={{
        fontFamily: "'Outfit', sans-serif",
        background: selected ? "#eef2ff" : "#f8fafc",
        color:      selected ? "#6366f1"  : "#94a3b8",
        border:     selected ? "1.5px solid #c7d2fe" : "1.5px solid #e8edf5",
        transform:  selected ? "scale(1.03)" : "scale(1)",
        boxShadow:  selected ? "0 1px 6px rgba(99,102,241,0.2)" : "none",
      }}>
      {selected ? <Check size={10} /> : <Plus size={10} />}
      {skill}
    </button>
  );
}

/* ─── Weight slider row ─── */
function WeightRow({ wKey, val, onChange, total }) {
  const meta    = WEIGHT_META[wKey];
  const pct     = Math.round((val / Math.max(total, 1)) * 100);
  const [tip, setTip] = useState(false);

  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-xl transition-all"
         style={{ background: val > 0 ? meta.color+"08" : "transparent" }}>
      <span style={{ fontSize:18, lineHeight:1, flexShrink:0 }}>{meta.icon}</span>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold" style={{ fontFamily:"'Outfit',sans-serif", color:meta.color }}>
              {meta.label}
            </span>
            <button type="button" onMouseEnter={() => setTip(true)} onMouseLeave={() => setTip(false)}
              className="w-4 h-4 rounded-full flex items-center justify-center text-xs leading-none"
              style={{ background:"var(--border)", color:"var(--text-muted)", cursor:"help" }}>
              ?
            </button>
            {tip && (
              <span className="absolute z-10 text-xs px-2.5 py-1.5 rounded-lg shadow-lg"
                    style={{ background:"#1e293b", color:"#f1f5f9", fontFamily:"'Nunito',sans-serif",
                             maxWidth:180, lineHeight:1.5, marginTop:-40 }}>
                {meta.desc}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs" style={{ color:"var(--text-muted)" }}>({pct}% of total)</span>
            <span className="text-base font-extrabold w-8 text-right"
                  style={{ fontFamily:"'Outfit',sans-serif", color:meta.color }}>
              {val}
            </span>
          </div>
        </div>
        <input type="range" min={0} max={80} step={5} value={val}
          onChange={e => onChange(wKey, +e.target.value)}
          className="w-full" style={{ accentColor:meta.color }} />
        {/* Mini fill bar */}
        <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background:"var(--border)" }}>
          <div style={{ height:"100%", borderRadius:99, width:`${(val/80)*100}%`,
                        background:`linear-gradient(90deg, ${meta.color}60, ${meta.color})`,
                        transition:"width 0.3s ease" }} />
        </div>
      </div>
    </div>
  );
}

/* ─── Step indicator ─── */
function StepDot({ n, current, done }) {
  const active = n === current;
  const isDone = n < current || done;
  return (
    <div className="flex items-center gap-1.5">
      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-all"
           style={{
             fontFamily: "'Outfit',sans-serif",
             background: isDone ? "#059669" : active ? "var(--accent-gradient)" : "var(--border)",
             color:      isDone || active ? "#fff" : "var(--text-muted)",
             boxShadow:  active ? "0 2px 8px rgba(99,102,241,0.4)" : "none",
           }}>
        {isDone ? <Check size={11} /> : n}
      </div>
    </div>
  );
}

export default function RoleForm({ initialData, onSubmit, onCancel, loading }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title:                   initialData?.title || "",
    description:             initialData?.description || "",
    required_skills:         initialData?.required_skills || [],
    experience_min:          initialData?.experience_min ?? 1,
    experience_max:          initialData?.experience_max ?? 5,
    required_education:      initialData?.required_education || [],
    preferred_certifications:initialData?.preferred_certifications || [],
    openings:                initialData?.openings ?? 1,
    weights:                 initialData?.weights || { ...DEFAULT_WEIGHTS },
  });
  const [skillTab,   setSkillTab]   = useState("Frontend");
  const [customSkill, setCustomSkill] = useState("");
  const [customCert,  setCustomCert ] = useState("");

  const totalWeight = Object.values(form.weights).reduce((a,b) => a+b, 0);
  const weightsOk   = totalWeight === 100;

  /* Helpers */
  const toggleItem = (field, val) =>
    setForm(p => ({
      ...p,
      [field]: p[field].includes(val) ? p[field].filter(x => x !== val) : [...p[field], val],
    }));

  const addCustom = (field, val, clear) => {
    const v = val.trim();
    if (!v) return;
    setForm(p => ({ ...p, [field]: p[field].includes(v) ? p[field] : [...p[field], v] }));
    clear("");
  };

  const handleWeight = (key, val) =>
    setForm(p => ({ ...p, weights: { ...p.weights, [key]: val } }));

  const STEPS = [
    { n:1, label:"Basics"    },
    { n:2, label:"Skills"    },
    { n:3, label:"Criteria"  },
    { n:4, label:"Weights"   },
  ];

  const canNext = () => {
    if (step === 1) return form.title.trim().length > 0;
    if (step === 2) return form.required_skills.length > 0;
    if (step === 3) return true;
    if (step === 4) return weightsOk;
    return true;
  };

  const handleSubmit = () => {
    if (step < 4) { setStep(s => s+1); return; }
    onSubmit(form);
  };

  return (
    <div>
      {/* ── Step indicator ── */}
      <div className="flex items-center gap-2 mb-6">
        {STEPS.map((s, i) => (
          <div key={s.n} className="flex items-center gap-2">
            <button type="button" onClick={() => s.n < step && setStep(s.n)}
              className="flex items-center gap-1.5 transition-all"
              style={{ cursor: s.n < step ? "pointer" : "default" }}>
              <StepDot n={s.n} current={step} done={false} />
              <span className="text-xs font-bold hidden sm:block"
                    style={{ fontFamily:"'Outfit',sans-serif",
                             color: s.n === step ? "var(--accent)" : s.n < step ? "#059669" : "var(--text-muted)" }}>
                {s.label}
              </span>
            </button>
            {i < STEPS.length-1 && (
              <div className="h-px w-6 sm:w-10 flex-shrink-0 transition-all"
                   style={{ background: step > s.n ? "#059669" : "var(--border)" }} />
            )}
          </div>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* STEP 1 — Basics */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {step === 1 && (
        <div className="space-y-4" style={{ animation:"fadeUp 0.25s ease" }}>
          <div>
            <label className="form-label">Role Title *</label>
            <input className="form-input text-base" value={form.title}
              onChange={e => setForm({...form, title:e.target.value})}
              placeholder="e.g. Senior React Developer"
              style={{ fontFamily:"'Outfit',sans-serif", fontWeight:600 }} />
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea className="form-input" rows={3} value={form.description}
              onChange={e => setForm({...form, description:e.target.value})}
              placeholder="Describe the role, responsibilities, and team culture…" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Min Experience (years)</label>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setForm(p=>({...p, experience_min:Math.max(0,p.experience_min-1)}))}
                  className="w-9 h-9 rounded-lg font-bold text-lg flex items-center justify-center transition-all"
                  style={{ border:"1.5px solid var(--border)", background:"#fff", color:"var(--text-secondary)" }}>−</button>
                <input type="number" min={0} max={20} className="form-input text-center font-bold text-lg"
                  value={form.experience_min}
                  onChange={e => setForm({...form, experience_min:+e.target.value})}
                  style={{ fontFamily:"'Outfit',sans-serif" }} />
                <button type="button" onClick={() => setForm(p=>({...p, experience_min:Math.min(20,p.experience_min+1)}))}
                  className="w-9 h-9 rounded-lg font-bold text-lg flex items-center justify-center transition-all"
                  style={{ border:"1.5px solid var(--border)", background:"#fff", color:"var(--text-secondary)" }}>+</button>
              </div>
            </div>
            <div>
              <label className="form-label">Max Experience (years)</label>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setForm(p=>({...p, experience_max:Math.max(0,p.experience_max-1)}))}
                  className="w-9 h-9 rounded-lg font-bold text-lg flex items-center justify-center transition-all"
                  style={{ border:"1.5px solid var(--border)", background:"#fff", color:"var(--text-secondary)" }}>−</button>
                <input type="number" min={0} max={30} className="form-input text-center font-bold text-lg"
                  value={form.experience_max}
                  onChange={e => setForm({...form, experience_max:+e.target.value})}
                  style={{ fontFamily:"'Outfit',sans-serif" }} />
                <button type="button" onClick={() => setForm(p=>({...p, experience_max:Math.min(30,p.experience_max+1)}))}
                  className="w-9 h-9 rounded-lg font-bold text-lg flex items-center justify-center transition-all"
                  style={{ border:"1.5px solid var(--border)", background:"#fff", color:"var(--text-secondary)" }}>+</button>
              </div>
            </div>
          </div>
          <div>
            <label className="form-label">Number of Openings</label>
            <div className="flex items-center gap-3">
              {[1,2,3,4,5,10].map(n => (
                <button key={n} type="button" onClick={() => setForm({...form, openings:n})}
                  className="w-10 h-10 rounded-xl font-bold text-sm transition-all"
                  style={{
                    fontFamily:"'Outfit',sans-serif",
                    background: form.openings===n ? "var(--accent-gradient)" : "#fff",
                    color:      form.openings===n ? "#fff" : "var(--text-secondary)",
                    border:     form.openings===n ? "none"  : "1.5px solid var(--border)",
                    boxShadow:  form.openings===n ? "0 2px 8px rgba(99,102,241,0.35)" : "none",
                  }}>
                  {n}
                </button>
              ))}
              <input type="number" min={1} value={form.openings}
                onChange={e => setForm({...form, openings:+e.target.value})}
                className="form-input w-20 text-center font-bold"
                style={{ fontFamily:"'Outfit',sans-serif" }}
                placeholder="Custom" />
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* STEP 2 — Skills */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {step === 2 && (
        <div className="space-y-4" style={{ animation:"fadeUp 0.25s ease" }}>
          {/* Skill domain tabs */}
          <div>
            <label className="form-label">Pick skills from a domain</label>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {Object.keys(PRESET_SKILLS).map(tab => (
                <button key={tab} type="button" onClick={() => setSkillTab(tab)}
                  className="text-xs font-bold px-3 py-1.5 rounded-full transition-all"
                  style={{
                    fontFamily:"'Outfit',sans-serif",
                    background: skillTab===tab ? "var(--accent-gradient)" : "#fff",
                    color:      skillTab===tab ? "#fff" : "var(--text-secondary)",
                    border:     skillTab===tab ? "none" : "1.5px solid var(--border)",
                    boxShadow:  skillTab===tab ? "0 2px 8px rgba(99,102,241,0.3)" : "none",
                  }}>
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 p-3 rounded-xl min-h-[56px]"
                 style={{ background:"var(--page-bg)", border:"1.5px solid var(--border)" }}>
              {PRESET_SKILLS[skillTab].map(s => (
                <SkillChip key={s} skill={s}
                  selected={form.required_skills.includes(s)}
                  onClick={v => toggleItem("required_skills", v)} />
              ))}
            </div>
          </div>

          {/* Custom skill input */}
          <div>
            <label className="form-label">Or type a custom skill</label>
            <div className="flex gap-2">
              <input className="form-input flex-1" value={customSkill}
                onChange={e => setCustomSkill(e.target.value)}
                onKeyDown={e => e.key==="Enter" && (e.preventDefault(), addCustom("required_skills",customSkill,setCustomSkill))}
                placeholder="Type skill name and press Enter…" />
              <button type="button"
                onClick={() => addCustom("required_skills",customSkill,setCustomSkill)}
                className="btn-secondary px-3">
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Selected skills */}
          {form.required_skills.length > 0 && (
            <div>
              <label className="form-label">
                Selected skills ({form.required_skills.length})
              </label>
              <div className="flex flex-wrap gap-1.5 p-3 rounded-xl"
                   style={{ background:"var(--accent-light)", border:"1.5px dashed #c7d2fe", minHeight:44 }}>
                {form.required_skills.map(s => (
                  <span key={s} className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-full"
                        style={{ background:"#fff", color:"var(--accent)", border:"1.5px solid #c7d2fe",
                                 fontFamily:"'Outfit',sans-serif" }}>
                    {s}
                    <button type="button" onClick={() => toggleItem("required_skills", s)}
                      className="w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors hover:bg-red-100"
                      style={{ color:"#e11d48" }}>
                      <X size={9} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* STEP 3 — Education & Certs */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {step === 3 && (
        <div className="space-y-5" style={{ animation:"fadeUp 0.25s ease" }}>
          <div>
            <label className="form-label">Required Education (select all that apply)</label>
            <div className="flex flex-wrap gap-2 p-3 rounded-xl"
                 style={{ background:"var(--page-bg)", border:"1.5px solid var(--border)" }}>
              {PRESET_EDUCATION.map(e => (
                <button key={e} type="button" onClick={() => toggleItem("required_education", e)}
                  className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full transition-all"
                  style={{
                    fontFamily:"'Outfit',sans-serif",
                    background: form.required_education.includes(e) ? "#f0fdf4" : "#fff",
                    color:      form.required_education.includes(e) ? "#15803d" : "var(--text-secondary)",
                    border:     form.required_education.includes(e) ? "1.5px solid #bbf7d0" : "1.5px solid var(--border)",
                    boxShadow:  form.required_education.includes(e) ? "0 1px 4px rgba(22,163,74,0.2)" : "none",
                  }}>
                  {form.required_education.includes(e) ? <Check size={10}/> : <Plus size={10}/>}
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="form-label">
              Preferred Certifications
              <span className="ml-2 font-normal" style={{ color:"var(--text-placeholder)", fontSize:11 }}>
                (optional — used as bonus score)
              </span>
            </label>
            <div className="flex gap-2 mb-2">
              <input className="form-input flex-1" value={customCert}
                onChange={e => setCustomCert(e.target.value)}
                onKeyDown={e => e.key==="Enter" && (e.preventDefault(), addCustom("preferred_certifications",customCert,setCustomCert))}
                placeholder="e.g. AWS Solutions Architect, CKA…" />
              <button type="button"
                onClick={() => addCustom("preferred_certifications",customCert,setCustomCert)}
                className="btn-secondary px-3">
                <Plus size={16}/>
              </button>
            </div>
            {form.preferred_certifications.length > 0 && (
              <div className="flex flex-wrap gap-1.5 p-3 rounded-xl"
                   style={{ background:"#fffbeb", border:"1.5px dashed #fde68a" }}>
                {form.preferred_certifications.map(c => (
                  <span key={c} className="flex items-center gap-1 text-xs font-bold px-2.5 py-1.5 rounded-full"
                        style={{ background:"#fff", color:"#b45309", border:"1.5px solid #fde68a",
                                 fontFamily:"'Outfit',sans-serif" }}>
                    🏅 {c}
                    <button type="button" onClick={() => toggleItem("preferred_certifications",c)}
                      className="hover:opacity-70"><X size={9}/></button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* STEP 4 — Weights */}
      {/* ══════════════════════════════════════════════════════════════ */}
      {step === 4 && (
        <div className="space-y-3" style={{ animation:"fadeUp 0.25s ease" }}>
          {/* Total indicator */}
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs" style={{ color:"var(--text-muted)" }}>
              Adjust sliders so weights add up to exactly 100
            </p>
            <div className="flex items-center gap-2">
              <div className="h-2 rounded-full overflow-hidden w-24"
                   style={{ background:"var(--border)" }}>
                <div style={{
                  height:"100%", borderRadius:99,
                  width:`${Math.min(totalWeight,100)}%`,
                  background: weightsOk ? "linear-gradient(90deg,#22c55e,#16a34a)"
                            : totalWeight > 100 ? "linear-gradient(90deg,#f59e0b,#ef4444)"
                            : "linear-gradient(90deg,#6366f1,#8b5cf6)",
                  transition:"width 0.3s ease, background 0.3s ease",
                }}/>
              </div>
              <span className="text-sm font-extrabold"
                    style={{ fontFamily:"'Outfit',sans-serif",
                             color: weightsOk ? "#059669" : totalWeight > 100 ? "#e11d48" : "var(--accent)" }}>
                {totalWeight}/100
              </span>
              {weightsOk && <Check size={14} style={{ color:"#059669" }}/>}
            </div>
          </div>

          {/* Quick presets */}
          <div className="flex gap-2 mb-2">
            {[
              { label:"Skills-first",  w:{ skill:50, experience:15, project:15, education:10, certification:10 } },
              { label:"Experience-first", w:{ skill:30, experience:35, project:15, education:10, certification:10 } },
              { label:"Balanced",      w:{ skill:35, experience:25, project:20, education:10, certification:10 } },
            ].map(p => (
              <button key={p.label} type="button" onClick={() => setForm(f=>({...f, weights:p.w}))}
                className="text-xs font-bold px-3 py-1.5 rounded-full transition-all"
                style={{ fontFamily:"'Outfit',sans-serif", background:"#fff",
                         color:"var(--accent)", border:"1.5px solid #c7d2fe" }}>
                {p.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl overflow-hidden" style={{ border:"1.5px solid var(--border)" }}>
            {Object.entries(form.weights).map(([k,v], i) => (
              <div key={k} style={{ borderBottom: i < 4 ? "1px solid var(--border)" : "none" }}>
                <WeightRow wKey={k} val={v} onChange={handleWeight} total={totalWeight} />
              </div>
            ))}
          </div>

          {!weightsOk && (
            <p className="text-xs text-center font-semibold" style={{ color:"#e11d48" }}>
              ⚠️ Weights total {totalWeight} — please adjust to reach exactly 100
            </p>
          )}
        </div>
      )}

      {/* ── Navigation buttons ── */}
      <div className="flex gap-3 mt-6 pt-4" style={{ borderTop:"1.5px solid var(--border-subtle)" }}>
        {onCancel && step === 1 && (
          <button type="button" onClick={onCancel} className="btn-secondary flex-1">Cancel</button>
        )}
        {step > 1 && (
          <button type="button" onClick={() => setStep(s=>s-1)} className="btn-secondary flex-1">
            ← Back
          </button>
        )}
        <button type="button" onClick={handleSubmit}
          disabled={!canNext() || (step===4 && loading)}
          className="btn-primary flex-1 disabled:opacity-40">
          {loading && step === 4
            ? <><Loader2 size={14} className="animate-spin"/> Saving…</>
            : step < 4
              ? <>Next →</>
              : initialData ? "✓ Update Role" : "✓ Create Role"
          }
        </button>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes spin { to { transform:rotate(360deg); } }
        .animate-spin { animation: spin 0.7s linear infinite; }
      `}</style>
    </div>
  );
}
