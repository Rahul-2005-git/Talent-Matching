import { useEffect, useState, useRef } from "react";
import { Upload, Search, Filter, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import CandidateTable from "../components/CandidateTable";
import { getCandidates, deleteCandidate, uploadDataset } from "../services/api";

const SKILL_OPTIONS = [
  "", "React", "Python", "Java", "Node.js", "SQL", "Machine Learning",
  "AWS", "Docker", "Kubernetes", "JavaScript", "TypeScript", "Spring Boot",
];

export default function Candidates() {
  const [candidates, setCandidates] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [skill, setSkill] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef();

  const fetchCandidates = (pg = page, s = search, sk = skill) => {
    setLoading(true);
    getCandidates({ page: pg, limit: 20, search: s, skill: sk })
      .then((data) => {
        setCandidates(data.candidates);
        setTotal(data.total);
        setPages(data.pages);
      })
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCandidates(1, search, skill);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCandidates(1, search, skill);
  };

  const handleSkillFilter = (val) => {
    setSkill(val);
    setPage(1);
    fetchCandidates(1, search, val);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this candidate?")) return;
    try {
      await deleteCandidate(id);
      toast.success("Candidate deleted");
      fetchCandidates(page, search, skill);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setUploading(true);
    try {
      const res = await uploadDataset(formData);
      toast.success(res.message || `Imported ${res.inserted} candidates`);
      fetchCandidates(1, "", "");
      setSearch("");
      setSkill("");
      setPage(1);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Candidates
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {total.toLocaleString()} total candidates in database
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => fetchCandidates(page, search, skill)}
            className="btn-ghost p-2"
            title="Refresh"
          >
            <RefreshCw size={16} />
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="btn-primary flex items-center gap-2"
          >
            <Upload size={16} />
            {uploading ? "Importing…" : "Upload Dataset"}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,.csv"
            className="hidden"
            onChange={handleUpload}
          />
        </div>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1 min-w-[220px]">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name…"
              className="form-input pl-9 w-full"
            />
          </div>
          <button type="submit" className="btn-secondary px-4">
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <Filter size={15} style={{ color: "var(--text-muted)" }} />
          <select
            value={skill}
            onChange={(e) => handleSkillFilter(e.target.value)}
            className="form-input"
          >
            {SKILL_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s || "All Skills"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <CandidateTable
        candidates={candidates}
        total={total}
        page={page}
        pages={pages}
        loading={loading}
        onPageChange={(p) => {
          setPage(p);
          fetchCandidates(p, search, skill);
        }}
        onDelete={handleDelete}
      />
    </div>
  );
}
