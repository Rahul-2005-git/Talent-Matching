import { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft, ExternalLink, MapPin, BookOpen, Award,
  Folder, Briefcase, Star, Zap, Copy, Check,
  TrendingUp, Clock, DollarSign, ChevronRight,
} from "lucide-react";
import { getCandidate } from "../services/api";

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const SKILL_COLORS = ["skill-blue","skill-purple","skill-green","skill-orange","skill-pink"];
const AVATAR_GRADIENTS = [
  "linear-gradient(135deg,#6366f1,#8b5cf6)",
  "linear-gradient(135deg,#06b6d4,#6366f1)",
  "linear-gradient(135deg,#10b981,#06b6d4)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#ec4899,#8b5cf6)",
];
function avatarGradient(name = "") {
  return AVATAR_GRADIENTS[name.charCodeAt(0) % AVATAR_GRADIENTS.length];
}
function initials(name = "") {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase() || "?";
}

/* ─── Animated Ring ─────────────────────────────────────────────────────────── */
function ScoreRing({ score = 0, size = 96, stroke = 8 }) {
  const [progress, setProgress] = useState(0);
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#6366f1" : score >= 40 ? "#f59e0b" : "#ef4444";

  useEffect(() => {
    const t = setTimeout(() => setProgress(score), 200);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="var(--border)" strokeWidth={stroke} />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={color} strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ - (circ * progress) / 100}
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)", filter: `drop-shadow(0 0 6px ${color}88)` }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0,
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
      }}>
        <span style={{
          fontSize: 20, fontWeight: 800, color,
          fontFamily: "'Syne', sans-serif", lineHeight: 1,
        }}>{progress}</span>
        <span style={{ fontSize: 9, color: "var(--text-muted)", marginTop: 1 }}>/ 100</span>
      </div>
    </div>
  );
}

/* ─── Animated Progress Bar ─────────────────────────────────────────────────── */
function ProgressBar({ label, value, max = 100, color, delay = 0 }) {
  const [w, setW] = useState(0);
  const pct = Math.round((value / max) * 100);
  useEffect(() => {
    const t = setTimeout(() => setW(pct), 300 + delay);
    return () => clearTimeout(t);
  }, [pct, delay]);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 12, color: "var(--text-secondary)", textTransform: "capitalize" }}>{label}</span>
        <span style={{ fontSize: 12, fontWeight: 700, color }}>{pct}%</span>
      </div>
      <div style={{ height: 6, background: "var(--border)", borderRadius: 99, overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 99,
          width: `${w}%`, background: color,
          boxShadow: `0 0 8px ${color}66`,
          transition: "width 0.8s cubic-bezier(0.4,0,0.2,1)",
        }} />
      </div>
    </div>
  );
}

/* ─── Copy Button ───────────────────────────────────────────────────────────── */
function CopyBtn({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button onClick={copy} title="Copy" style={{
      background: "none", border: "none", cursor: "pointer",
      color: copied ? "#22c55e" : "var(--text-muted)",
      display: "inline-flex", alignItems: "center", padding: 0, marginLeft: 4,
    }}>
      {copied ? <Check size={11} /> : <Copy size={11} />}
    </button>
  );
}

/* ─── Tab Bar ───────────────────────────────────────────────────────────────── */
const TABS = ["Overview", "Skills", "Credentials", "Match Info"];

function TabBar({ active, onChange }) {
  return (
    <div style={{
      display: "flex", gap: 2,
      background: "var(--card-bg)",
      border: "1px solid var(--border)",
      backdropFilter: "blur(12px)",
      borderRadius: 14, padding: 4,
      overflowX: "auto",
    }}>
      {TABS.map(tab => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          style={{
            padding: "7px 16px", borderRadius: 10, border: "none",
            fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: active === tab ? 600 : 500,
            cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s",
            background: active === tab ? "var(--accent-gradient)" : "transparent",
            color: active === tab ? "#fff" : "var(--text-muted)",
            boxShadow: active === tab ? "0 2px 12px var(--accent-glow)" : "none",
          }}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

/* ─── Info Pill ─────────────────────────────────────────────────────────────── */
function InfoPill({ icon: Icon, label, value, color = "var(--accent)" }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 10,
      padding: "12px 16px", borderRadius: 12,
      background: "var(--card-bg)", border: "1px solid var(--glass-border)",
      backdropFilter: "blur(12px)", flex: 1, minWidth: 140,
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10, flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: color + "22",
      }}>
        <Icon size={15} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: 10, color: "var(--text-muted)", margin: 0, textTransform: "uppercase", letterSpacing: "0.06em", fontFamily: "'Syne', sans-serif" }}>{label}</p>
        <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)", margin: "1px 0 0", fontFamily: "'Syne', sans-serif" }}>{value}</p>
      </div>
    </div>
  );
}

/* ─── Section Title ─────────────────────────────────────────────────────────── */
function SectionTitle({ children }) {
  return (
    <p style={{
      fontSize: 10, fontWeight: 700, textTransform: "uppercase",
      letterSpacing: "0.1em", color: "var(--text-muted)",
      fontFamily: "'Syne', sans-serif", marginBottom: 14,
    }}>{children}</p>
  );
}

/* ─── Card Block ────────────────────────────────────────────────────────────── */
function Block({ children, style }) {
  return (
    <div className="card" style={{ padding: "20px 22px", ...style }}>
      {children}
    </div>
  );
}

/* ─── Fade In Wrapper ───────────────────────────────────────────────────────── */
function FadeIn({ children, delay = 0 }) {
  const [vis, setVis] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVis(true), delay); return () => clearTimeout(t); }, [delay]);
  return (
    <div style={{
      opacity: vis ? 1 : 0,
      transform: vis ? "translateY(0)" : "translateY(14px)",
      transition: "opacity 0.45s ease, transform 0.45s ease",
    }}>
      {children}
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────────────────────────── */
export default function CandidateDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("Overview");

  useEffect(() => {
    getCandidate(id)
      .then(setCandidate)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  /* ── Loading ── */
  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 280, gap: 14 }}>
        <div className="loading-spinner" />
        <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Loading candidate…</p>
      </div>
    );
  }

  /* ── Not found ── */
  if (!candidate) {
    return (
      <div className="card" style={{ padding: 48, textAlign: "center", maxWidth: 400, margin: "40px auto" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>🕵️</div>
        <p style={{ color: "var(--text-primary)", fontWeight: 700, fontFamily: "'Syne', sans-serif", fontSize: 16 }}>
          Candidate not found
        </p>
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 6, marginBottom: 20 }}>
          This profile may have been removed or the link is invalid.
        </p>
        <button onClick={() => navigate("/candidates")} className="btn-primary">
          <ArrowLeft size={14} /> Back to Candidates
        </button>
      </div>
    );
  }

  const grad = avatarGradient(candidate.name);
  const expScore = Math.min((candidate.experience_years / 15) * 100, 100);
  const skillScore = Math.min((candidate.skills?.length || 0) * 8, 100);
  const certScore  = Math.min((candidate.certifications?.length || 0) * 25, 100);
  const projScore  = Math.min((candidate.projects?.length || 0) * 20, 100);
  const overallScore = Math.round((expScore * 0.3 + skillScore * 0.4 + certScore * 0.15 + projScore * 0.15));

  return (
    <div style={{ maxWidth: 860, margin: "0 auto", display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Breadcrumb ── */}
      <FadeIn delay={0}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Link
            to="/candidates"
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              fontSize: 13, color: "var(--text-muted)", textDecoration: "none",
              padding: "6px 10px", borderRadius: 8,
              background: "var(--card-bg)", border: "1px solid var(--border)",
              transition: "color 0.2s",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
          >
            <ArrowLeft size={13} /> Candidates
          </Link>
          <ChevronRight size={13} style={{ color: "var(--text-muted)" }} />
          <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{candidate.name}</span>
        </div>
      </FadeIn>

      {/* ── Hero Card ── */}
      <FadeIn delay={60}>
        <div className="card" style={{
          padding: "28px 28px 24px",
          background: "var(--card-bg)",
          overflow: "hidden", position: "relative",
        }}>
          {/* bg glow */}
          <div style={{
            position: "absolute", top: -40, right: -40,
            width: 200, height: 200, borderRadius: "50%",
            background: "var(--accent)", filter: "blur(60px)", opacity: 0.08,
            pointerEvents: "none",
          }} />

          <div style={{ display: "flex", alignItems: "flex-start", gap: 20, flexWrap: "wrap", position: "relative" }}>
            {/* Avatar */}
            <div style={{
              width: 72, height: 72, borderRadius: 20, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              background: grad, color: "#fff",
              fontSize: 26, fontWeight: 800, fontFamily: "'Syne', sans-serif",
              boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
              border: "3px solid rgba(255,255,255,0.12)",
            }}>
              {initials(candidate.name)}
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h1 style={{
                  fontSize: 22, fontWeight: 800, color: "var(--text-primary)",
                  fontFamily: "'Syne', sans-serif", margin: 0,
                }}>
                  {candidate.name}
                </h1>
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: "3px 10px",
                  borderRadius: 99, background: "rgba(99,102,241,0.18)",
                  color: "var(--accent)", border: "1px solid rgba(99,102,241,0.3)",
                  fontFamily: "'Syne', sans-serif", letterSpacing: "0.05em",
                }}>
                  {candidate.experience_years >= 8 ? "Senior" : candidate.experience_years >= 3 ? "Mid-Level" : "Junior"}
                </span>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px", marginTop: 10 }}>
                {[
                  { icon: MapPin,    val: candidate.location || "Location N/A" },
                  { icon: BookOpen,  val: candidate.education || "Education N/A" },
                  { icon: Briefcase, val: `${candidate.experience_years} yrs experience` },
                ].map(({ icon: Icon, val }) => (
                  <span key={val} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--text-muted)" }}>
                    <Icon size={12} /> {val}
                  </span>
                ))}
              </div>

              {candidate.linkedin_url && (
                <a
                  href={candidate.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    fontSize: 12, color: "#60a5fa", textDecoration: "none",
                    marginTop: 8,
                  }}
                >
                  <ExternalLink size={12} /> LinkedIn Profile
                </a>
              )}
            </div>

            {/* Score Ring */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <ScoreRing score={overallScore} size={88} stroke={7} />
              <span style={{ fontSize: 10, color: "var(--text-muted)", textAlign: "center" }}>Profile Score</span>
            </div>
          </div>

          {/* Info Pills row */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 20 }}>
            <InfoPill icon={Clock}       label="Experience"  value={`${candidate.experience_years} yrs`}   color="#6366f1" />
            <InfoPill icon={Star}        label="Skills"      value={`${candidate.skills?.length || 0} listed`} color="#8b5cf6" />
            <InfoPill icon={Award}       label="Certs"       value={`${candidate.certifications?.length || 0} earned`}  color="#06b6d4" />
            {candidate.salary_expectation_lpa && (
              <InfoPill icon={DollarSign} label="Expected CTC" value={`₹${candidate.salary_expectation_lpa} LPA`} color="#10b981" />
            )}
          </div>
        </div>
      </FadeIn>

      {/* ── Tabs ── */}
      <FadeIn delay={120}>
        <TabBar active={tab} onChange={setTab} />
      </FadeIn>

      {/* ── Tab Content ── */}
      {tab === "Overview" && (
        <FadeIn delay={50}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

            {/* Profile strength bars */}
            <Block>
              <SectionTitle>Profile Strength</SectionTitle>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <ProgressBar label="Experience"     value={expScore}   color="#6366f1" delay={0}   />
                <ProgressBar label="Skills Breadth" value={skillScore} color="#8b5cf6" delay={80}  />
                <ProgressBar label="Certifications" value={certScore}  color="#06b6d4" delay={160} />
                <ProgressBar label="Projects"       value={projScore}  color="#10b981" delay={240} />
              </div>
            </Block>

            {/* Quick skills preview */}
            <Block>
              <SectionTitle>Top Skills</SectionTitle>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {(candidate.skills || []).slice(0, 10).map((s, i) => (
                  <span key={s} className={`skill-badge ${SKILL_COLORS[i % 5]}`}>{s}</span>
                ))}
                {(candidate.skills?.length || 0) > 10 && (
                  <button
                    onClick={() => setTab("Skills")}
                    style={{
                      fontSize: 11, padding: "3px 10px", borderRadius: 99,
                      background: "var(--border)", color: "var(--text-muted)",
                      border: "none", cursor: "pointer",
                    }}
                  >
                    +{candidate.skills.length - 10} more
                  </button>
                )}
                {!candidate.skills?.length && (
                  <p style={{ fontSize: 13, color: "var(--text-muted)" }}>No skills listed</p>
                )}
              </div>
            </Block>
          </div>
        </FadeIn>
      )}

      {tab === "Skills" && (
        <FadeIn delay={50}>
          <Block>
            <SectionTitle>All Skills ({candidate.skills?.length || 0})</SectionTitle>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {(candidate.skills || []).map((s, i) => (
                <span key={s} className={`skill-badge ${SKILL_COLORS[i % 5]}`}
                  style={{ animation: `fadeSlideIn 0.3s ease ${i * 30}ms both` }}>
                  {s}
                </span>
              ))}
              {!candidate.skills?.length && (
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>No skills listed</p>
              )}
            </div>
          </Block>
        </FadeIn>
      )}

      {tab === "Credentials" && (
        <FadeIn delay={50}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {/* Certifications */}
            <Block>
              <SectionTitle>Certifications ({candidate.certifications?.length || 0})</SectionTitle>
              {candidate.certifications?.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {candidate.certifications.map((c, i) => (
                    <div key={c} style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "10px 12px", borderRadius: 10,
                      background: "var(--card-hover)", border: "1px solid var(--border)",
                      animation: `fadeSlideIn 0.3s ease ${i * 60}ms both`,
                    }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "rgba(99,102,241,0.15)",
                      }}>
                        <Award size={14} style={{ color: "var(--accent)" }} />
                      </div>
                      <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{c}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>No certifications listed</p>
              )}
            </Block>

            {/* Projects */}
            <Block>
              <SectionTitle>Projects ({candidate.projects?.length || 0})</SectionTitle>
              {candidate.projects?.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {candidate.projects.map((p, i) => (
                    <div key={p} style={{
                      display: "flex", alignItems: "center", gap: 10,
                      padding: "10px 12px", borderRadius: 10,
                      background: "var(--card-hover)", border: "1px solid var(--border)",
                      animation: `fadeSlideIn 0.3s ease ${i * 60}ms both`,
                    }}>
                      <div style={{
                        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "rgba(139,92,246,0.15)",
                      }}>
                        <Folder size={14} style={{ color: "#8b5cf6" }} />
                      </div>
                      <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{p}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: 13, color: "var(--text-muted)" }}>No projects listed</p>
              )}
            </Block>
          </div>
        </FadeIn>
      )}

      {tab === "Match Info" && (
        <FadeIn delay={50}>
          <Block>
            <SectionTitle>AI Match Engine</SectionTitle>
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              gap: 16, padding: "24px 0",
            }}>
              <div style={{
                width: 60, height: 60, borderRadius: 16,
                display: "flex", alignItems: "center", justifyContent: "center",
                background: "rgba(99,102,241,0.15)",
              }}>
                <Zap size={28} style={{ color: "var(--accent)" }} />
              </div>
              <div style={{ textAlign: "center", maxWidth: 340 }}>
                <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text-primary)", fontFamily: "'Syne', sans-serif", margin: 0 }}>
                  Run matching to see {candidate.name.split(" ")[0]}'s scores
                </p>
                <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 8, lineHeight: 1.6 }}>
                  Select a job role and run the AI match engine to get a detailed score breakdown for skills, experience, certifications and more.
                </p>
              </div>
              <Link to="/matching" className="btn-primary">
                <Zap size={14} /> Go to Matching
              </Link>
            </div>
          </Block>
        </FadeIn>
      )}

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}