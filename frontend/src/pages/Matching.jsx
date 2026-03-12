import { useEffect, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { Zap, Download } from "lucide-react";
import toast from "react-hot-toast";
import MatchResults from "../components/MatchResults";
import { getRoles, runMatching } from "../services/api";

function scoreColor(score) {
  if (score >= 80) return "#22c55e";
  if (score >= 60) return "#3b82f6";
  if (score >= 40) return "#f59e0b";
  return "#ef4444";
}

export default function Matching() {
  const [roles, setRoles] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState("");
  const [results, setResults] = useState([]);
  const [meta, setMeta] = useState(null);
  const [running, setRunning] = useState(false);
  const [ran, setRan] = useState(false);

  useEffect(() => {
    getRoles().then((d) => setRoles(d.roles)).catch(console.error);
  }, []);

  const handleRun = async () => {
    if (!selectedRoleId) {
      toast.error("Please select a role first");
      return;
    }
    setRunning(true);
    setRan(false);
    try {
      const res = await runMatching(selectedRoleId);
      setResults(res.results);
      setMeta({ role_title: res.role_title, total: res.total_candidates });
      setRan(true);
      toast.success(`Matched ${res.results.length} candidates for ${res.role_title}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRunning(false);
    }
  };

  // Score distribution for chart
  const scoreDistribution = ran
    ? [
        { range: "0–20%", count: results.filter((r) => r.final_score < 20).length },
        { range: "20–40%", count: results.filter((r) => r.final_score >= 20 && r.final_score < 40).length },
        { range: "40–60%", count: results.filter((r) => r.final_score >= 40 && r.final_score < 60).length },
        { range: "60–80%", count: results.filter((r) => r.final_score >= 60 && r.final_score < 80).length },
        { range: "80–100%", count: results.filter((r) => r.final_score >= 80).length },
      ]
    : [];

  const handleExportCSV = () => {
    if (!results.length) return;
    const header = "Rank,Name,Score,Experience,Education,Location\n";
    const rows = results
      .map(
        (r) =>
          `${r.rank},"${r.candidate_name}",${r.final_score},${r.experience_years},"${r.education}","${r.location}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `matching_${meta?.role_title?.replace(/\s+/g, "_")}_results.csv`;
    a.click();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
          Run Matching
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Select a role to rank all candidates by match score
        </p>
      </div>

      {/* Control panel */}
      <div className="card p-5 flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[220px]">
          <label className="form-label">Select Job Role</label>
          <select
            value={selectedRoleId}
            onChange={(e) => setSelectedRoleId(e.target.value)}
            className="form-input w-full"
          >
            <option value="">— Choose a role —</option>
            {roles.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title} ({r.required_skills?.length} skills)
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleRun}
          disabled={running || !selectedRoleId}
          className="btn-primary flex items-center gap-2 disabled:opacity-40 h-10"
        >
          <Zap size={16} />
          {running ? "Running…" : "Run Matching"}
        </button>

        {ran && (
          <button
            onClick={handleExportCSV}
            className="btn-secondary flex items-center gap-2 h-10"
          >
            <Download size={16} />
            Export CSV
          </button>
        )}
      </div>

      {/* Summary + chart */}
      {ran && meta && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Summary cards */}
          <div className="card p-4 flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-wider"
               style={{ color: "var(--text-muted)" }}>
              Summary
            </p>
            <div>
              <p className="text-xl font-bold" style={{ color: "var(--text-primary)" }}>
                {meta.role_title}
              </p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                {meta.total} candidates evaluated
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-1">
              {[
                { label: "Excellent (≥80%)", count: results.filter((r) => r.final_score >= 80).length, color: "#22c55e" },
                { label: "Good (60-80%)", count: results.filter((r) => r.final_score >= 60 && r.final_score < 80).length, color: "#3b82f6" },
                { label: "Fair (40-60%)", count: results.filter((r) => r.final_score >= 40 && r.final_score < 60).length, color: "#f59e0b" },
                { label: "Poor (<40%)", count: results.filter((r) => r.final_score < 40).length, color: "#ef4444" },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <p className="text-lg font-bold" style={{ color: s.color }}>
                    {s.count}
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {s.label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Score distribution chart */}
          <div className="card p-4 lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider mb-3"
               style={{ color: "var(--text-muted)" }}>
              Score Distribution
            </p>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={scoreDistribution} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                <YAxis tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card-bg)",
                    border: "1px solid var(--border)",
                    borderRadius: 8,
                    color: "var(--text-primary)",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Results table */}
      <MatchResults results={results} loading={running} />
    </div>
  );
}
