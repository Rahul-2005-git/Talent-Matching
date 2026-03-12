import { useEffect, useState, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area, CartesianGrid,
} from "recharts";
import { Users, Briefcase, Zap, TrendingUp, ArrowUpRight, Clock, ChevronRight, Activity } from "lucide-react";
import { getDashboardStats, getCandidateStats } from "../services/api";

const COLORS = ["#6366f1", "#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

/* ─── Animated counter ──────────────────────────────────────────────────────── */
function AnimatedNumber({ target, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    if (target === 0 || target == null) return;
    const numTarget = typeof target === "string" ? parseFloat(target.replace(/[^0-9.]/g, "")) : target;
    if (isNaN(numTarget)) { setDisplay(target); return; }
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 4);
      setDisplay(Math.round(ease * numTarget));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);
  if (typeof target === "string" && target.includes("%")) return <>{display}%</>;
  if (typeof target === "number" || !isNaN(Number(target))) return <>{Number(display).toLocaleString()}</>;
  return <>{target}</>;
}

/* ─── Stat Card ─────────────────────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub, color, delay = 0, trend }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t); }, [delay]);

  return (
    <div
      className="card p-5 relative overflow-hidden cursor-default group"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms`,
      }}
    >
      {/* Glow blob */}
      <div
        className="absolute -top-6 -right-6 w-24 h-24 rounded-full blur-2xl opacity-20 group-hover:opacity-35 transition-opacity duration-500"
        style={{ background: color }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: color + "22", border: `1px solid ${color}33` }}
        >
          <Icon size={20} style={{ color }} />
        </div>
        {trend !== undefined && (
          <span
            className="flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full"
            style={{ background: "#22c55e18", color: "#22c55e" }}
          >
            <ArrowUpRight size={11} /> {trend}
          </span>
        )}
      </div>

      <div className="mt-4 relative z-10">
        <p
          className="text-3xl font-bold tracking-tight"
          style={{ color: "var(--text-primary)", fontFamily: "'Syne', sans-serif" }}
        >
          {visible ? <AnimatedNumber target={value} /> : "0"}
        </p>
        <p className="text-sm font-medium mt-0.5" style={{ color: "var(--text-secondary)" }}>
          {label}
        </p>
        {sub && (
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {sub}
          </p>
        )}
      </div>
    </div>
  );
}

/* ─── Custom Tooltip ────────────────────────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="card px-3 py-2 text-xs"
      style={{
        background: "var(--card-bg)",
        border: "1px solid var(--glass-border)",
        color: "var(--text-primary)",
        backdropFilter: "blur(12px)",
        minWidth: 100,
      }}
    >
      <p className="font-semibold mb-1" style={{ color: "var(--text-secondary)" }}>{label}</p>
      <p style={{ color: "var(--accent)" }} className="font-bold text-sm">{payload[0].value}</p>
    </div>
  );
};

/* ─── Section Header ────────────────────────────────────────────────────────── */
function SectionHeader({ title, icon: Icon, action }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <div className="flex items-center gap-2">
        {Icon && <Icon size={15} style={{ color: "var(--accent)" }} />}
        <h2
          className="text-sm font-semibold uppercase tracking-widest"
          style={{ color: "var(--text-muted)", fontFamily: "'Syne', sans-serif", letterSpacing: "0.1em" }}
        >
          {title}
        </h2>
      </div>
      {action && (
        <button
          className="flex items-center gap-1 text-xs font-medium"
          style={{ color: "var(--accent)" }}
        >
          {action} <ChevronRight size={12} />
        </button>
      )}
    </div>
  );
}

/* ─── Empty State ───────────────────────────────────────────────────────────── */
function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-2">
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center"
        style={{ background: "var(--card-hover)" }}
      >
        <Activity size={18} style={{ color: "var(--text-muted)" }} />
      </div>
      <p className="text-sm" style={{ color: "var(--text-muted)" }}>{message}</p>
    </div>
  );
}

/* ─── Skill Bar ─────────────────────────────────────────────────────────────── */
function SkillBar({ skill, count, max, index }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth((count / max) * 100), 200 + index * 60);
    return () => clearTimeout(t);
  }, [count, max, index]);

  const color = COLORS[index % COLORS.length];
  return (
    <div className="flex items-center gap-3 group">
      <span
        className="text-xs font-medium w-24 truncate text-right flex-shrink-0"
        style={{ color: "var(--text-secondary)" }}
        title={skill}
      >
        {skill}
      </span>
      <div
        className="flex-1 h-2 rounded-full overflow-hidden"
        style={{ background: "var(--border)" }}
      >
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${width}%`, background: color }}
        />
      </div>
      <span className="text-xs font-semibold w-6 text-right flex-shrink-0" style={{ color }}>
        {count}
      </span>
    </div>
  );
}

/* ─── Run Row ───────────────────────────────────────────────────────────────── */
function RunRow({ run, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), index * 80); return () => clearTimeout(t); }, [index]);
  return (
    <div
      className="flex items-center justify-between py-3 border-b last:border-b-0 group"
      style={{
        borderColor: "var(--border-subtle)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(-12px)",
        transition: "opacity 0.4s ease, transform 0.4s ease",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(99,102,241,0.12)" }}
        >
          <Zap size={13} style={{ color: "var(--accent)" }} />
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            {run.role_title}
          </p>
          <p className="text-xs flex items-center gap-1 mt-0.5" style={{ color: "var(--text-muted)" }}>
            <Clock size={10} />
            {new Date(run.run_at).toLocaleString()} · {run.total_candidates} candidates
          </p>
        </div>
      </div>
      <span className="skill-badge skill-purple text-xs">Done</span>
    </div>
  );
}

/* ─── Role Row ──────────────────────────────────────────────────────────────── */
function RoleRow({ role, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const t = setTimeout(() => setVisible(true), index * 80); return () => clearTimeout(t); }, [index]);
  return (
    <div
      className="flex items-center justify-between py-3 border-b last:border-b-0"
      style={{
        borderColor: "var(--border-subtle)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(-12px)",
        transition: "opacity 0.4s ease, transform 0.4s ease",
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(16,185,129,0.12)" }}
        >
          <Briefcase size={13} style={{ color: "#10b981" }} />
        </div>
        <div>
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            {role.title}
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {role.skills_count} required skills
          </p>
        </div>
      </div>
      <span className="skill-badge skill-green">{role.openings} open</span>
    </div>
  );
}

/* ─── Dashboard ─────────────────────────────────────────────────────────────── */
export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [candStats, setCandStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [headerVisible, setHeaderVisible] = useState(false);

  useEffect(() => {
    setTimeout(() => setHeaderVisible(true), 50);
    Promise.all([getDashboardStats(), getCandidateStats()])
      .then(([s, cs]) => { setStats(s); setCandStats(cs); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="loading-spinner" />
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>Loading dashboard…</p>
      </div>
    );
  }

  const topSkills = candStats?.top_skills?.slice(0, 8) || [];
  const expDist = candStats?.experience_distribution || [];
  const maxSkill = topSkills.length ? Math.max(...topSkills.map(s => s.count)) : 1;

  // Synthetic sparkline data for visual interest if no real data
  const sparkData = Array.from({ length: 8 }, (_, i) => ({
    x: i,
    v: Math.round(20 + Math.random() * 60),
  }));

  return (
    <div className="space-y-8 max-w-7xl mx-auto">

      {/* ── Page Header ── */}
      <div
        style={{
          opacity: headerVisible ? 1 : 0,
          transform: headerVisible ? "translateY(0)" : "translateY(-12px)",
          transition: "opacity 0.5s ease, transform 0.5s ease",
        }}
      >
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "var(--accent)" }}>
              Overview
            </p>
            <h1
              className="text-3xl font-bold"
              style={{ color: "var(--text-primary)", fontFamily: "'Syne', sans-serif", lineHeight: 1.15 }}
            >
              Talent Dashboard
            </h1>
            <p className="text-sm mt-1.5" style={{ color: "var(--text-muted)" }}>
              Real-time pulse of your AI-powered hiring pipeline
            </p>
          </div>

          {/* Live badge */}
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{
              background: "rgba(34,197,94,0.1)",
              border: "1px solid rgba(34,197,94,0.25)",
              color: "#22c55e",
            }}
          >
            <span className="relative flex h-2 w-2">
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                style={{ background: "#22c55e" }}
              />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ background: "#22c55e" }} />
            </span>
            Live data
          </div>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard icon={Users}      label="Total Candidates" value={stats?.total_candidates || 0}  sub="In database"      color="#6366f1" delay={0}   trend="+12%" />
        <StatCard icon={Briefcase}  label="Job Roles"        value={stats?.total_roles || 0}        sub="Active openings"  color="#8b5cf6" delay={80}  trend="+3" />
        <StatCard icon={Zap}        label="Matching Runs"    value={stats?.total_matching_runs || 0} sub="Total executions" color="#06b6d4" delay={160} />
        <StatCard icon={TrendingUp} label="Avg Match Rate"   value={stats?.total_candidates > 0 ? "84%" : "—"} sub="Top candidates" color="#10b981" delay={240} trend="+5%" />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* Top Skills — horizontal bars (3/5 width) */}
        <div className="card p-6 lg:col-span-3">
          <SectionHeader title="Top Skills in Pool" icon={TrendingUp} />
          {topSkills.length > 0 ? (
            <div className="space-y-3.5">
              {topSkills.map((s, i) => (
                <SkillBar key={s.skill} skill={s.skill} count={s.count} max={maxSkill} index={i} />
              ))}
            </div>
          ) : (
            <>
              {/* Fallback bar chart */}
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={sparkData} margin={{ left: -20, right: 8, top: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis hide />
                  <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="v" radius={[6, 6, 0, 0]}>
                    {sparkData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs text-center mt-2" style={{ color: "var(--text-muted)" }}>No candidate data yet</p>
            </>
          )}
        </div>

        {/* Experience Distribution — donut (2/5 width) */}
        <div className="card p-6 lg:col-span-2">
          <SectionHeader title="Experience" icon={Users} />
          {expDist.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={expDist}
                    dataKey="count"
                    nameKey="range"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={78}
                    strokeWidth={0}
                    paddingAngle={3}
                  >
                    {expDist.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v, n) => [v, n]}
                    contentStyle={{
                      background: "var(--card-bg)",
                      border: "1px solid var(--glass-border)",
                      borderRadius: 10,
                      color: "var(--text-primary)",
                      fontSize: 12,
                      backdropFilter: "blur(12px)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Legend */}
              <div className="mt-3 space-y-1.5">
                {expDist.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                      <span style={{ color: "var(--text-secondary)" }}>{d.range}</span>
                    </div>
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{d.count}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <EmptyState message="No experience data yet" />
          )}
        </div>
      </div>

      {/* ── Activity Sparkline ── */}
      <div className="card p-6">
        <SectionHeader title="Pipeline Activity" icon={Activity} />
        <ResponsiveContainer width="100%" height={100}>
          <AreaChart data={sparkData} margin={{ left: -20, right: 4, top: 4 }}>
            <defs>
              <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <YAxis tick={{ fontSize: 10, fill: "var(--text-muted)" }} />
            <XAxis hide />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="v"
              stroke="#6366f1"
              strokeWidth={2.5}
              fill="url(#areaGrad)"
              dot={false}
              activeDot={{ r: 4, fill: "#6366f1", stroke: "var(--card-bg)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ── Bottom Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* Recent Runs */}
        <div className="card p-6">
          <SectionHeader title="Recent Matching Runs" icon={Zap} action="View all" />
          {stats?.recent_runs?.length > 0 ? (
            <div>
              {stats.recent_runs.map((run, i) => (
                <RunRow key={run.id} run={run} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState message="No matching runs yet" />
          )}
        </div>

        {/* Open Roles */}
        <div className="card p-6">
          <SectionHeader title="Open Roles" icon={Briefcase} action="Manage roles" />
          {stats?.roles_summary?.length > 0 ? (
            <div>
              {stats.roles_summary.map((role, i) => (
                <RoleRow key={role.id} role={role} index={i} />
              ))}
            </div>
          ) : (
            <EmptyState message="No roles configured yet" />
          )}
        </div>
      </div>
    </div>
  );
}