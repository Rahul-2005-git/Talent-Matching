import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown, ChevronRight, Book, Zap, Users,
  Briefcase, BarChart2, Upload, Search,
  ArrowRight, MessageCircle, FileText, ExternalLink,
} from "lucide-react";

/* ─── FAQ Item ───────────────────────────────────────────────────────────────── */
function FAQ({ q, a, index }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{
      borderRadius: 12, overflow: "hidden",
      border: `1px solid ${open ? "rgba(99,102,241,0.3)" : "var(--border)"}`,
      background: open ? "rgba(99,102,241,0.04)" : "var(--card-hover)",
      transition: "all 0.2s",
      animation: `fadeSlide 0.3s ease ${index * 50}ms both`,
    }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: "100%", display: "flex", alignItems: "center",
          justifyContent: "space-between", gap: 12,
          padding: "14px 16px", background: "none", border: "none",
          cursor: "pointer", textAlign: "left",
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", lineHeight: 1.4, fontFamily: "'Syne', sans-serif" }}>
          {q}
        </span>
        <ChevronDown size={15} style={{
          color: "var(--text-muted)", flexShrink: 0,
          transform: open ? "rotate(180deg)" : "none",
          transition: "transform 0.25s",
        }} />
      </button>
      {open && (
        <div style={{ padding: "0 16px 14px", animation: "expandIn 0.2s ease" }}>
          <p style={{ fontSize: 13, color: "var(--text-secondary)", margin: 0, lineHeight: 1.7 }}>{a}</p>
        </div>
      )}
    </div>
  );
}

/* ─── Quick Card ─────────────────────────────────────────────────────────────── */
function QuickCard({ icon: Icon, color, title, desc, to, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Link
      to={to}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        textDecoration: "none",
        padding: "18px", borderRadius: 14,
        background: "var(--card-bg)", backdropFilter: "blur(12px)",
        border: `1px solid ${hovered ? color + "44" : "var(--glass-border)"}`,
        boxShadow: hovered ? `0 8px 24px ${color}18` : "var(--shadow-card)",
        transition: "all 0.2s ease",
        transform: hovered ? "translateY(-2px)" : "none",
        display: "flex", flexDirection: "column", gap: 10,
        animation: `fadeSlide 0.3s ease ${delay}ms both`,
      }}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 12,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: color + "18",
      }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>{title}</p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", margin: "3px 0 0", lineHeight: 1.5 }}>{desc}</p>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: "auto" }}>
        <span style={{ fontSize: 11, color, fontWeight: 600 }}>Go there</span>
        <ArrowRight size={11} style={{ color }} />
      </div>
    </Link>
  );
}

const FAQS = [
  {
    q: "How does the AI matching engine score candidates?",
    a: "TalentMatch scores each candidate across five dimensions: skill overlap, experience years, education match, certifications, and project relevance. Each dimension gets a raw score (0–100), then the weighted average is calculated using the role's configured weights. The final_score is this weighted sum."
  },
  {
    q: "What file formats can I upload for candidates?",
    a: "You can upload both JSON and CSV files. JSON files should be an array of candidate objects. CSV files should have headers matching the candidate fields (name, skills, experience_years, education, location, etc.). The system will parse and import them automatically."
  },
  {
    q: "Can I configure different weights per role?",
    a: "Yes! When creating or editing a Job Role, you can set custom weights for each scoring dimension (Skill, Experience, Project, Education, Certification). The weights must total exactly 100%. This lets you prioritize skill-heavy roles vs. education-heavy roles differently."
  },
  {
    q: "How many candidates can I upload at once?",
    a: "There's no hard limit on dataset size — the system is designed to handle hundreds or thousands of candidates. Matching runs scale with the number of candidates in your pool. For very large datasets (10,000+), matching may take a few seconds."
  },
  {
    q: "Can I export the matching results?",
    a: "Yes. On the Run Matching page, after a match run completes, click 'Export CSV' to download a spreadsheet with all ranked candidates, their scores, experience, education, and location."
  },
  {
    q: "How do I update a candidate's information?",
    a: "Navigate to Candidates → click 'View' on the candidate → you can see their full profile. To bulk-update, re-upload a dataset with the same candidate IDs and the system will update existing records."
  },
  {
    q: "What does the 'Run Matching' badge mean on candidates?",
    a: "The 'New' badge on Run Matching in the sidebar is a visual indicator to draw attention to the feature. It doesn't indicate pending actions — it's purely decorative to highlight the AI engine feature."
  },
];

/* ─── Help Page ──────────────────────────────────────────────────────────────── */
export default function Help() {
  const [searchQ, setSearchQ] = useState("");
  const filtered = searchQ
    ? FAQS.filter(f => f.q.toLowerCase().includes(searchQ.toLowerCase()) || f.a.toLowerCase().includes(searchQ.toLowerCase()))
    : FAQS;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28, maxWidth: 860, margin: "0 auto" }}>

      {/* ── Hero Banner ── */}
      <div style={{
        padding: "36px 36px 32px", borderRadius: 20,
        background: "linear-gradient(135deg,rgba(99,102,241,0.14),rgba(139,92,246,0.12))",
        border: "1px solid rgba(99,102,241,0.25)",
        backdropFilter: "blur(16px)",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: "#6366f1", filter: "blur(70px)", opacity: 0.12, pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--accent)", margin: "0 0 10px", fontFamily: "'Syne', sans-serif" }}>
            Documentation
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 900, color: "var(--text-primary)", margin: "0 0 10px", fontFamily: "'Syne', sans-serif" }}>
            Help & Resources
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-muted)", margin: "0 0 20px", lineHeight: 1.6, maxWidth: 480 }}>
            Everything you need to get the most out of TalentMatch — from setup guides to advanced scoring configuration.
          </p>

          {/* Search bar */}
          <div style={{ position: "relative", maxWidth: 420 }}>
            <Search size={14} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }} />
            <input
              value={searchQ}
              onChange={e => setSearchQ(e.target.value)}
              placeholder="Search FAQs…"
              style={{
                width: "100%", padding: "10px 12px 10px 36px", borderRadius: 11,
                background: "var(--card-bg)", border: "1px solid var(--border)",
                color: "var(--text-primary)", fontSize: 13,
                fontFamily: "'DM Sans', sans-serif", outline: "none", boxSizing: "border-box",
                transition: "border-color 0.2s",
              }}
              onFocus={e => e.target.style.borderColor = "var(--accent)"}
              onBlur={e => e.target.style.borderColor = "var(--border)"}
            />
          </div>
        </div>
      </div>

      {/* ── Quick Nav ── */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)", margin: "0 0 14px", fontFamily: "'Syne', sans-serif" }}>
          Quick Navigation
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 12 }}>
          <QuickCard icon={BarChart2} color="#6366f1" title="Dashboard"   desc="Overview & pipeline stats"        to="/dashboard"  delay={0}   />
          <QuickCard icon={Users}     color="#8b5cf6" title="Candidates"  desc="Upload & manage your talent pool"  to="/candidates" delay={60}  />
          <QuickCard icon={Briefcase} color="#06b6d4" title="Job Roles"   desc="Define roles & scoring weights"   to="/roles"      delay={120} />
          <QuickCard icon={Zap}       color="#10b981" title="AI Matching" desc="Run AI-powered candidate ranking"  to="/matching"   delay={180} />
        </div>
      </div>

      {/* ── Getting Started ── */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)", margin: "0 0 14px", fontFamily: "'Syne', sans-serif" }}>
          Getting Started
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[
            { step: "01", title: "Upload your candidates", desc: "Go to Candidates → Upload Dataset. Accepts JSON or CSV files with skill, experience, and education data.", color: "#6366f1" },
            { step: "02", title: "Create a job role",       desc: "Go to Job Roles → New Role. Define required skills, experience range, and scoring weights.", color: "#8b5cf6" },
            { step: "03", title: "Run matching",            desc: "Go to Run Matching → Select your role → click Run Matching. Results are ranked by AI score.", color: "#10b981" },
            { step: "04", title: "Review & export",         desc: "Expand any candidate row to see the score breakdown. Click Export CSV to download the shortlist.", color: "#f59e0b" },
          ].map(({ step, title, desc, color }, i) => (
            <div key={step} style={{
              display: "flex", gap: 16, padding: "16px 18px", borderRadius: 14,
              background: "var(--card-bg)", border: "1px solid var(--glass-border)",
              backdropFilter: "blur(12px)",
              animation: `fadeSlide 0.3s ease ${i * 60}ms both`,
            }}>
              <span style={{ fontSize: 22, fontWeight: 900, color, opacity: 0.3, fontFamily: "'Syne', sans-serif", lineHeight: 1, flexShrink: 0, minWidth: 36 }}>{step}</span>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", margin: "0 0 4px", fontFamily: "'Syne', sans-serif" }}>{title}</p>
                <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0, lineHeight: 1.6 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── FAQs ── */}
      <div>
        <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--text-muted)", margin: "0 0 14px", fontFamily: "'Syne', sans-serif" }}>
          Frequently Asked Questions {searchQ && `— "${searchQ}" (${filtered.length} result${filtered.length !== 1 ? "s" : ""})`}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.length > 0
            ? filtered.map((f, i) => <FAQ key={i} q={f.q} a={f.a} index={i} />)
            : (
              <div style={{ padding: "32px", textAlign: "center", background: "var(--card-bg)", borderRadius: 14, border: "1px solid var(--border)" }}>
                <p style={{ fontSize: 14, color: "var(--text-muted)", margin: 0 }}>No FAQs match "{searchQ}"</p>
              </div>
            )
          }
        </div>
      </div>

      {/* ── Support CTA ── */}
      <div style={{
        padding: "28px 28px", borderRadius: 18,
        background: "var(--card-bg)", border: "1px solid var(--glass-border)",
        backdropFilter: "blur(14px)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 46, height: 46, borderRadius: 14, flexShrink: 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.2)",
          }}>
            <MessageCircle size={20} style={{ color: "var(--accent)" }} />
          </div>
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: 0, fontFamily: "'Syne', sans-serif" }}>
              Still have questions?
            </p>
            <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "2px 0 0" }}>
              Reach out to our support team at support@talentmatch.ai
            </p>
          </div>
        </div>
        <a
          href="mailto:support@talentmatch.ai"
          style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            padding: "10px 20px", borderRadius: 11,
            background: "var(--accent-gradient)", color: "#fff",
            fontSize: 13, fontWeight: 700, textDecoration: "none",
            fontFamily: "'Syne', sans-serif",
            boxShadow: "0 4px 14px var(--accent-glow)",
            transition: "box-shadow 0.2s, transform 0.15s",
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px var(--accent-glow)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 4px 14px var(--accent-glow)"; }}
        >
          Contact Support <ExternalLink size={12} />
        </a>
      </div>

      <style>{`
        @keyframes fadeSlide  { from { opacity:0; transform:translateY(8px); }  to { opacity:1; transform:none; } }
        @keyframes expandIn   { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:none; } }
      `}</style>
    </div>
  );
}