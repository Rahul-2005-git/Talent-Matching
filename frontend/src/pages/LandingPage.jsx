import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Brain, Zap, Users, Briefcase, TrendingUp, ArrowRight,
  CheckCircle, Star, Shield, BarChart2, ChevronDown, Play,
  Sparkles, Target, Award, Clock,
} from "lucide-react";

/* ─── Typewriter ─────────────────────────────────────────────────────────────── */
const WORDS = ["Smarter", "Faster", "Accurate", "Effortless", "Intelligent"];
function Typewriter() {
  const [idx, setIdx] = useState(0);
  const [sub, setSub] = useState(0);
  const [del, setDel] = useState(false);
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      const word = WORDS[idx];
      if (!del) {
        if (sub < word.length) { setSub(s => s + 1); }
        else { setTimeout(() => setDel(true), 1600); }
      } else {
        if (sub > 0) { setSub(s => s - 1); }
        else { setDel(false); setIdx(i => (i + 1) % WORDS.length); }
      }
    }, del ? 55 : 90);
    return () => clearTimeout(t);
  }, [idx, sub, del]);

  useEffect(() => {
    const t = setInterval(() => setBlink(b => !b), 530);
    return () => clearInterval(t);
  }, []);

  return (
    <span style={{ color: "var(--accent-light, #a5b4fc)" }}>
      {WORDS[idx].slice(0, sub)}
      <span style={{ opacity: blink ? 1 : 0, transition: "opacity 0.1s", color: "#6366f1" }}>|</span>
    </span>
  );
}

/* ─── Animated counter ───────────────────────────────────────────────────────── */
function Counter({ target, suffix = "", prefix = "" }) {
  const [val, setVal] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStarted(true); }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const dur = 1800;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setVal(Math.round(ease * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [started, target]);

  return <span ref={ref}>{prefix}{val.toLocaleString()}{suffix}</span>;
}

/* ─── Scroll reveal ──────────────────────────────────────────────────────────── */
function Reveal({ children, delay = 0, direction = "up" }) {
  const [vis, setVis] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const from = {
    up:    "translateY(28px)",
    left:  "translateX(-28px)",
    right: "translateX(28px)",
    scale: "scale(0.93)",
  }[direction];

  return (
    <div
      ref={ref}
      style={{
        opacity: vis ? 1 : 0,
        transform: vis ? "none" : from,
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ─── Feature Card ───────────────────────────────────────────────────────────── */
function FeatureCard({ icon: Icon, title, desc, color, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <Reveal delay={delay}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          padding: "28px 24px", borderRadius: 20,
          background: hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)",
          border: `1px solid ${hovered ? color + "55" : "rgba(255,255,255,0.08)"}`,
          backdropFilter: "blur(16px)",
          transition: "all 0.3s ease",
          transform: hovered ? "translateY(-4px)" : "none",
          boxShadow: hovered ? `0 20px 50px ${color}20` : "none",
          cursor: "default",
        }}
      >
        <div style={{
          width: 48, height: 48, borderRadius: 14, marginBottom: 18,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: color + "20", border: `1px solid ${color}35`,
          transition: "transform 0.3s",
          transform: hovered ? "scale(1.1)" : "none",
        }}>
          <Icon size={22} style={{ color }} />
        </div>
        <h3 style={{
          fontSize: 17, fontWeight: 800, color: "#f0f2fa",
          fontFamily: "'Syne', sans-serif", margin: "0 0 10px",
        }}>{title}</h3>
        <p style={{ fontSize: 14, color: "rgba(240,242,250,0.55)", lineHeight: 1.7, margin: 0 }}>
          {desc}
        </p>
      </div>
    </Reveal>
  );
}

/* ─── Stat Card ──────────────────────────────────────────────────────────────── */
function StatCard({ value, suffix, prefix, label, color, delay }) {
  return (
    <Reveal delay={delay} direction="scale">
      <div style={{
        textAlign: "center", padding: "32px 20px",
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.09)",
        borderRadius: 20, backdropFilter: "blur(12px)",
      }}>
        <p style={{
          fontSize: 44, fontWeight: 900, margin: "0 0 6px",
          fontFamily: "'Syne', sans-serif",
          background: `linear-gradient(135deg, ${color}, #fff)`,
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          lineHeight: 1,
        }}>
          <Counter target={value} suffix={suffix} prefix={prefix} />
        </p>
        <p style={{ fontSize: 14, color: "rgba(240,242,250,0.5)", margin: 0 }}>{label}</p>
      </div>
    </Reveal>
  );
}

/* ─── Testimonial ────────────────────────────────────────────────────────────── */
function Testimonial({ quote, name, role, avatar, delay }) {
  return (
    <Reveal delay={delay}>
      <div style={{
        padding: "24px", borderRadius: 18,
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.09)",
        backdropFilter: "blur(14px)",
      }}>
        <div style={{ display: "flex", gap: 2, marginBottom: 14 }}>
          {Array(5).fill(0).map((_, i) => (
            <Star key={i} size={13} fill="#f59e0b" style={{ color: "#f59e0b" }} />
          ))}
        </div>
        <p style={{ fontSize: 14, color: "rgba(240,242,250,0.7)", lineHeight: 1.7, margin: "0 0 18px", fontStyle: "italic" }}>
          "{quote}"
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: "50%",
            background: `linear-gradient(135deg, #6366f1, #8b5cf6)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: 13, fontWeight: 800, fontFamily: "'Syne', sans-serif",
            flexShrink: 0,
          }}>
            {avatar}
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "#f0f2fa", margin: 0, fontFamily: "'Syne', sans-serif" }}>{name}</p>
            <p style={{ fontSize: 11, color: "rgba(240,242,250,0.45)", margin: 0 }}>{role}</p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ─── Navbar ─────────────────────────────────────────────────────────────────── */
function LandingNav({ scrolled }) {
  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
      padding: "0 40px", height: 64,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      background: scrolled ? "rgba(6,8,22,0.88)" : "transparent",
      backdropFilter: scrolled ? "blur(20px)" : "none",
      borderBottom: scrolled ? "1px solid rgba(255,255,255,0.07)" : "none",
      transition: "all 0.3s ease",
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{
          width: 34, height: 34, borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
          boxShadow: "0 4px 14px rgba(99,102,241,0.4)",
        }}>
          <Brain size={17} color="#fff" />
        </div>
        <span style={{ fontSize: 16, fontWeight: 800, color: "#f0f2fa", fontFamily: "'Syne', sans-serif" }}>
          TalentMatch
        </span>
      </div>

      {/* Nav links */}
      <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
        {["Features", "Stats", "Testimonials"].map(item => (
          <a
            key={item}
            href={`#${item.toLowerCase()}`}
            style={{
              fontSize: 13, fontWeight: 500, color: "rgba(240,242,250,0.6)",
              textDecoration: "none", transition: "color 0.2s",
            }}
            onMouseEnter={e => e.target.style.color = "#f0f2fa"}
            onMouseLeave={e => e.target.style.color = "rgba(240,242,250,0.6)"}
          >
            {item}
          </a>
        ))}
      </div>

      {/* CTA */}
      <Link to="/dashboard" style={{ textDecoration: "none" }}>
        <button style={{
          display: "flex", alignItems: "center", gap: 7,
          padding: "9px 20px", borderRadius: 10,
          background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
          border: "none", color: "#fff", fontSize: 13, fontWeight: 700,
          cursor: "pointer", fontFamily: "'Syne', sans-serif",
          boxShadow: "0 4px 16px rgba(99,102,241,0.4)",
          transition: "box-shadow 0.2s, transform 0.15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 6px 24px rgba(99,102,241,0.6)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(99,102,241,0.4)"; e.currentTarget.style.transform = "none"; }}
        >
          Open Dashboard <ArrowRight size={13} />
        </button>
      </Link>
    </nav>
  );
}

/* ─── Landing Page ───────────────────────────────────────────────────────────── */
export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [heroVis, setHeroVis] = useState(false);

  useEffect(() => {
    setTimeout(() => setHeroVis(true), 100);
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#060818", color: "#f0f2fa", overflowX: "hidden" }}>

      {/* ── Video BG ── */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0 }}>
        <video autoPlay muted loop playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }}>
          <source src="/bg.mp4" type="video/mp4" />
        </video>
        {/* Multi-layer overlay for depth */}
        <div style={{ position: "absolute", inset: 0, background: "rgba(4,5,18,0.72)" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(99,102,241,0.18) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 50% 40% at 80% 80%, rgba(139,92,246,0.12) 0%, transparent 60%)" }} />
      </div>

      {/* ── Floating particles ── */}
      <div style={{ position: "fixed", inset: 0, zIndex: 1, pointerEvents: "none" }}>
        {Array(18).fill(0).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: Math.random() * 3 + 1,
              height: Math.random() * 3 + 1,
              borderRadius: "50%",
              background: i % 3 === 0 ? "#6366f1" : i % 3 === 1 ? "#8b5cf6" : "#06b6d4",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              opacity: Math.random() * 0.5 + 0.1,
              animation: `float ${4 + Math.random() * 6}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 4}s`,
            }}
          />
        ))}
      </div>

      <LandingNav scrolled={scrolled} />

      {/* ─────────────────────────────────────────────
          HERO
      ───────────────────────────────────────────── */}
      <section style={{
        position: "relative", zIndex: 2,
        minHeight: "100vh",
        display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", textAlign: "center",
        padding: "100px 24px 60px",
      }}>
        {/* AI badge */}
        <div
          style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            padding: "6px 16px", borderRadius: 99, marginBottom: 32,
            background: "rgba(99,102,241,0.12)",
            border: "1px solid rgba(99,102,241,0.35)",
            opacity: heroVis ? 1 : 0,
            transform: heroVis ? "none" : "translateY(-12px)",
            transition: "opacity 0.6s ease, transform 0.6s ease",
          }}
        >
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 8px #22c55e", animation: "pulse 2s ease infinite" }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: "#a5b4fc" }}>AI-Powered Talent Matching Platform</span>
          <Sparkles size={12} style={{ color: "#a5b4fc" }} />
        </div>

        {/* Headline */}
        <h1
          style={{
            fontSize: "clamp(38px, 6vw, 80px)",
            fontWeight: 900, lineHeight: 1.1,
            fontFamily: "'Syne', sans-serif",
            margin: "0 0 24px", maxWidth: 900,
            color: "#f0f2fa",
            opacity: heroVis ? 1 : 0,
            transform: heroVis ? "none" : "translateY(20px)",
            transition: "opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s",
          }}
        >
          Hire{" "}
          <Typewriter />
          <br />
          <span style={{
            background: "linear-gradient(135deg,#6366f1,#a5b4fc,#8b5cf6)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>
            with AI Precision
          </span>
        </h1>

        {/* Sub */}
        <p
          style={{
            fontSize: 18, color: "rgba(240,242,250,0.58)", lineHeight: 1.75,
            maxWidth: 560, margin: "0 auto 48px",
            fontFamily: "'DM Sans', sans-serif",
            opacity: heroVis ? 1 : 0,
            transform: heroVis ? "none" : "translateY(16px)",
            transition: "opacity 0.7s ease 0.2s, transform 0.7s ease 0.2s",
          }}
        >
          TalentMatch uses advanced AI to rank candidates against job roles — instantly surfacing the best matches from your entire talent pool.
        </p>

        {/* CTAs */}
        <div
          style={{
            display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center",
            opacity: heroVis ? 1 : 0,
            transform: heroVis ? "none" : "translateY(14px)",
            transition: "opacity 0.7s ease 0.35s, transform 0.7s ease 0.35s",
          }}
        >
          <Link to="/dashboard" style={{ textDecoration: "none" }}>
            <button style={{
              display: "flex", alignItems: "center", gap: 9,
              padding: "15px 32px", borderRadius: 14,
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              border: "none", color: "#fff",
              fontSize: 15, fontWeight: 700, cursor: "pointer",
              fontFamily: "'Syne', sans-serif",
              boxShadow: "0 8px 32px rgba(99,102,241,0.45)",
              transition: "all 0.2s",
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(99,102,241,0.6)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none";             e.currentTarget.style.boxShadow = "0 8px 32px rgba(99,102,241,0.45)"; }}
            >
              <Zap size={16} /> Get Started Free
            </button>
          </Link>

          <button style={{
            display: "flex", alignItems: "center", gap: 9,
            padding: "15px 28px", borderRadius: 14,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.15)",
            color: "rgba(240,242,250,0.85)",
            fontSize: 15, fontWeight: 600, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif",
            transition: "all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; }}
          >
            <Play size={14} fill="currentColor" /> Watch Demo
          </button>
        </div>

        {/* Trust strip */}
        <div
          style={{
            display: "flex", alignItems: "center", gap: 24, marginTop: 56, flexWrap: "wrap", justifyContent: "center",
            opacity: heroVis ? 1 : 0,
            transition: "opacity 0.7s ease 0.5s",
          }}
        >
          {[
            { icon: Shield,     text: "Enterprise-grade security" },
            { icon: Clock,      text: "Setup in minutes" },
            { icon: CheckCircle,text: "No credit card needed" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} style={{ display: "flex", alignItems: "center", gap: 6, color: "rgba(240,242,250,0.38)", fontSize: 12 }}>
              <Icon size={13} style={{ color: "#6366f1" }} /> {text}
            </div>
          ))}
        </div>

        {/* Scroll indicator */}
        <a href="#features" style={{
          position: "absolute", bottom: 32, left: "50%", transform: "translateX(-50%)",
          color: "rgba(240,242,250,0.3)", animation: "bounce 2s ease-in-out infinite",
          textDecoration: "none",
        }}>
          <ChevronDown size={22} />
        </a>
      </section>

      {/* ─────────────────────────────────────────────
          FEATURES
      ───────────────────────────────────────────── */}
      <section id="features" style={{ position: "relative", zIndex: 2, padding: "100px 40px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 64 }}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "#6366f1", margin: "0 0 14px", fontFamily: "'Syne', sans-serif" }}>
                What We Do
              </p>
              <h2 style={{ fontSize: "clamp(28px,4vw,48px)", fontWeight: 900, color: "#f0f2fa", margin: "0 0 18px", fontFamily: "'Syne', sans-serif", lineHeight: 1.2 }}>
                Everything you need to<br />find the perfect hire
              </h2>
              <p style={{ fontSize: 16, color: "rgba(240,242,250,0.5)", maxWidth: 500, margin: "0 auto" }}>
                From candidate management to AI-powered ranking, TalentMatch is your complete hiring command center.
              </p>
            </div>
          </Reveal>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 }}>
            {[
              { icon: Brain,     color: "#6366f1", title: "AI Match Engine",        desc: "Advanced algorithms analyze skills, experience, certifications, and projects to produce accurate match scores for every candidate.", delay: 0   },
              { icon: Users,     color: "#8b5cf6", title: "Talent Pool Management", desc: "Upload datasets via CSV or JSON, search, filter by skill and experience, and manage your entire candidate database in one place.", delay: 80  },
              { icon: Briefcase, color: "#06b6d4", title: "Role Builder",           desc: "Define job roles with required skills, experience thresholds, and openings count. Our engine automatically weights criteria.", delay: 160 },
              { icon: BarChart2, color: "#10b981", title: "Score Breakdown",        desc: "See exactly why each candidate ranked where they did, with per-dimension breakdown scores for full transparency.", delay: 240 },
              { icon: TrendingUp,color: "#f59e0b", title: "Analytics Dashboard",    desc: "Real-time charts for skill distributions, experience levels, match rates, and pipeline activity across all your roles.", delay: 320 },
              { icon: Target,    color: "#ec4899", title: "Instant Export",         desc: "Export ranked results as CSV in one click. Share shortlists with your hiring team without any extra steps.", delay: 400 },
            ].map(f => <FeatureCard key={f.title} {...f} />)}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────
          STATS
      ───────────────────────────────────────────── */}
      <section id="stats" style={{ position: "relative", zIndex: 2, padding: "100px 40px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <Reveal>
            <div style={{
              padding: "64px 48px", borderRadius: 28,
              background: "rgba(99,102,241,0.06)",
              border: "1px solid rgba(99,102,241,0.2)",
              backdropFilter: "blur(20px)",
              position: "relative", overflow: "hidden",
            }}>
              <div style={{ position: "absolute", top: -60, right: -60, width: 220, height: 220, borderRadius: "50%", background: "#6366f1", filter: "blur(80px)", opacity: 0.15, pointerEvents: "none" }} />
              <div style={{ textAlign: "center", marginBottom: 56 }}>
                <h2 style={{ fontSize: "clamp(26px,3.5vw,42px)", fontWeight: 900, color: "#f0f2fa", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                  Trusted by modern HR teams
                </h2>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))", gap: 20 }}>
                <StatCard value={10000} suffix="+"  label="Candidates Processed" color="#6366f1" delay={0}   />
                <StatCard value={98}    suffix="%"   label="Match Accuracy"       color="#22c55e" delay={80}  />
                <StatCard value={500}   suffix="+"   label="Job Roles Configured" color="#06b6d4" delay={160} />
                <StatCard value={4}     suffix="x"   label="Faster Shortlisting"  color="#f59e0b" delay={240} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ─────────────────────────────────────────────
          HOW IT WORKS
      ───────────────────────────────────────────── */}
      <section style={{ position: "relative", zIndex: 2, padding: "100px 40px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 64 }}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "#8b5cf6", margin: "0 0 14px", fontFamily: "'Syne', sans-serif" }}>
                How It Works
              </p>
              <h2 style={{ fontSize: "clamp(26px,4vw,42px)", fontWeight: 900, color: "#f0f2fa", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                Three steps to your best hire
              </h2>
            </div>
          </Reveal>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {[
              { num: "01", color: "#6366f1", title: "Upload Your Talent Pool",  desc: "Import candidates as CSV or JSON. Our system parses skills, experience, certifications, projects, and location automatically.", icon: Users },
              { num: "02", color: "#8b5cf6", title: "Define Your Role",          desc: "Set required skills, minimum experience, and number of openings. The AI engine adapts scoring weights accordingly.", icon: Briefcase },
              { num: "03", color: "#10b981", title: "Run & Export Results",      desc: "Hit Run Matching and get a ranked list in seconds. Dive into score breakdowns and export shortlists instantly.", icon: Zap },
            ].map((step, i) => (
              <Reveal key={step.num} delay={i * 100} direction="left">
                <div style={{
                  display: "flex", gap: 24, alignItems: "flex-start",
                  padding: "26px 28px", borderRadius: 18,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                  backdropFilter: "blur(12px)",
                }}>
                  <div style={{
                    fontSize: 32, fontWeight: 900, color: step.color,
                    fontFamily: "'Syne', sans-serif", opacity: 0.25,
                    lineHeight: 1, flexShrink: 0, minWidth: 48,
                  }}>
                    {step.num}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 9,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: step.color + "22",
                      }}>
                        <step.icon size={15} style={{ color: step.color }} />
                      </div>
                      <h3 style={{ fontSize: 16, fontWeight: 800, color: "#f0f2fa", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                        {step.title}
                      </h3>
                    </div>
                    <p style={{ fontSize: 14, color: "rgba(240,242,250,0.52)", lineHeight: 1.7, margin: 0 }}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────
          TESTIMONIALS
      ───────────────────────────────────────────── */}
      <section id="testimonials" style={{ position: "relative", zIndex: 2, padding: "100px 40px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <Reveal>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.14em", color: "#f59e0b", margin: "0 0 14px", fontFamily: "'Syne', sans-serif" }}>
                Testimonials
              </p>
              <h2 style={{ fontSize: "clamp(26px,4vw,42px)", fontWeight: 900, color: "#f0f2fa", margin: 0, fontFamily: "'Syne', sans-serif" }}>
                What HR teams say
              </h2>
            </div>
          </Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18 }}>
            {[
              { quote: "TalentMatch cut our shortlisting time from two weeks to two hours. The score breakdowns give us full confidence in every decision.", name: "Ananya Sharma", role: "Head of Talent, TechCorp India", avatar: "AS", delay: 0   },
              { quote: "The AI match engine is genuinely impressive. It surfaces candidates we would have missed with manual screening.", name: "Rahul Verma",   role: "HR Director, StartupX", avatar: "RV", delay: 100 },
              { quote: "Uploading our 500-candidate CSV and getting ranked results in seconds felt like magic. Game changer for our small team.", name: "Priya Nair",    role: "Talent Acquisition, FinanceHub", avatar: "PN", delay: 200 },
            ].map(t => <Testimonial key={t.name} {...t} />)}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────
          FINAL CTA
      ───────────────────────────────────────────── */}
      <section style={{ position: "relative", zIndex: 2, padding: "100px 40px 140px" }}>
        <Reveal>
          <div style={{
            maxWidth: 740, margin: "0 auto", textAlign: "center",
            padding: "72px 48px", borderRadius: 28,
            background: "linear-gradient(135deg,rgba(99,102,241,0.14),rgba(139,92,246,0.14))",
            border: "1px solid rgba(99,102,241,0.28)",
            backdropFilter: "blur(20px)",
            position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: -80, left: "50%", transform: "translateX(-50%)", width: 300, height: 300, borderRadius: "50%", background: "#6366f1", filter: "blur(90px)", opacity: 0.15, pointerEvents: "none" }} />
            <div style={{ position: "relative" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 20, padding: "5px 14px", borderRadius: 99, background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.3)" }}>
                <Award size={13} style={{ color: "#a5b4fc" }} />
                <span style={{ fontSize: 11, fontWeight: 600, color: "#a5b4fc" }}>Free to start · No credit card</span>
              </div>
              <h2 style={{ fontSize: "clamp(26px,4vw,44px)", fontWeight: 900, color: "#f0f2fa", margin: "0 0 18px", fontFamily: "'Syne', sans-serif", lineHeight: 1.2 }}>
                Ready to transform<br />your hiring process?
              </h2>
              <p style={{ fontSize: 16, color: "rgba(240,242,250,0.52)", margin: "0 auto 40px", maxWidth: 420, lineHeight: 1.7 }}>
                Join forward-thinking HR teams who use TalentMatch to find better candidates, faster.
              </p>
              <Link to="/dashboard" style={{ textDecoration: "none" }}>
                <button style={{
                  display: "inline-flex", alignItems: "center", gap: 9,
                  padding: "16px 36px", borderRadius: 14,
                  background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                  border: "none", color: "#fff",
                  fontSize: 16, fontWeight: 700, cursor: "pointer",
                  fontFamily: "'Syne', sans-serif",
                  boxShadow: "0 10px 40px rgba(99,102,241,0.5)",
                  transition: "all 0.2s",
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 16px 50px rgba(99,102,241,0.65)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 10px 40px rgba(99,102,241,0.5)"; }}
                >
                  Launch Dashboard <ArrowRight size={16} />
                </button>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ─────────────────────────────────────────────
          FOOTER
      ───────────────────────────────────────────── */}
      <footer style={{
        position: "relative", zIndex: 2,
        borderTop: "1px solid rgba(255,255,255,0.06)",
        padding: "32px 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 14,
        background: "rgba(6,8,22,0.5)", backdropFilter: "blur(10px)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
          }}>
            <Brain size={13} color="#fff" />
          </div>
          <span style={{ fontSize: 13, fontWeight: 700, color: "rgba(240,242,250,0.5)", fontFamily: "'Syne', sans-serif" }}>
            TalentMatch
          </span>
        </div>
        <p style={{ fontSize: 12, color: "rgba(240,242,250,0.3)", margin: 0 }}>
          © 2025 TalentMatch. AI-powered hiring intelligence.
        </p>
        <Link to="/dashboard" style={{
          fontSize: 12, color: "#6366f1", textDecoration: "none", fontWeight: 600,
        }}>
          Open Dashboard →
        </Link>
      </footer>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) }
          50% { transform: translateY(-12px) }
        }
        @keyframes bounce {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(8px); }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.5); }
          50% { box-shadow: 0 0 0 6px rgba(34,197,94,0); }
        }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  );
}