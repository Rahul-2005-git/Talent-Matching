import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import toast from "react-hot-toast";
import RoleForm from "../components/RoleForm";
import { getRoles, createRole, updateRole, deleteRole } from "../services/api";

function RoleCard({ role, onEdit, onDelete, expanded, onToggle }) {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 text-left"
      >
        <div className="flex items-center gap-4">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{ background: "var(--accent-gradient)" }}
          >
            {role.title.charAt(0)}
          </div>
          <div>
            <p className="font-semibold" style={{ color: "var(--text-primary)" }}>
              {role.title}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              {role.required_skills?.length || 0} skills · {role.experience_min}–
              {role.experience_max} yrs · {role.openings} opening{role.openings !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(role);
            }}
            className="btn-ghost p-1.5"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(role.id);
            }}
            className="btn-ghost p-1.5"
            style={{ color: "var(--danger)" }}
          >
            <Trash2 size={14} />
          </button>
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {expanded && (
        <div
          className="px-5 pb-5 space-y-3"
          style={{ borderTop: "1px solid var(--border)" }}
        >
          {role.description && (
            <p className="text-sm pt-3" style={{ color: "var(--text-secondary)" }}>
              {role.description}
            </p>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-2"
               style={{ color: "var(--text-muted)" }}>
              Required Skills
            </p>
            <div className="flex flex-wrap gap-1.5">
              {role.required_skills?.map((s) => (
                <span key={s} className="skill-badge skill-blue">{s}</span>
              ))}
            </div>
          </div>
          {role.required_education?.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider mb-2"
                 style={{ color: "var(--text-muted)" }}>
                Education
              </p>
              <div className="flex flex-wrap gap-1.5">
                {role.required_education.map((e) => (
                  <span key={e} className="skill-badge skill-green">{e}</span>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider mb-2"
               style={{ color: "var(--text-muted)" }}>
              Weights
            </p>
            <div className="grid grid-cols-5 gap-2">
              {Object.entries(role.weights || {}).map(([k, v]) => (
                <div key={k} className="text-center">
                  <div
                    className="text-lg font-bold"
                    style={{ color: "var(--accent)" }}
                  >
                    {v}
                  </div>
                  <div className="text-xs capitalize" style={{ color: "var(--text-muted)" }}>
                    {k}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState(null);

  const fetchRoles = () => {
    setLoading(true);
    getRoles()
      .then((data) => setRoles(data.roles))
      .catch((err) => toast.error(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editingRole) {
        await updateRole(editingRole.id, formData);
        toast.success("Role updated!");
      } else {
        await createRole(formData);
        toast.success("Role created!");
      }
      setShowForm(false);
      setEditingRole(null);
      fetchRoles();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this role?")) return;
    try {
      await deleteRole(id);
      toast.success("Role deleted");
      fetchRoles();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEdit = (role) => {
    setEditingRole(role);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Job Roles
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {roles.length} roles configured
          </p>
        </div>
        <button
          onClick={() => {
            setEditingRole(null);
            setShowForm(!showForm);
          }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} />
          {showForm && !editingRole ? "Cancel" : "New Role"}
        </button>
      </div>

      {/* Form panel */}
      {showForm && (
        <div className="card p-6">
          <h2 className="text-base font-semibold mb-4" style={{ color: "var(--text-primary)" }}>
            {editingRole ? `Edit: ${editingRole.title}` : "Create New Role"}
          </h2>
          <RoleForm
            initialData={editingRole}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingRole(null);
            }}
            loading={saving}
          />
        </div>
      )}

      {/* Role cards */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="loading-spinner" />
        </div>
      ) : roles.length === 0 ? (
        <div className="card p-12 flex flex-col items-center">
          <p style={{ color: "var(--text-muted)" }}>No roles yet. Create one above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {roles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              expanded={expandedId === role.id}
              onToggle={() =>
                setExpandedId(expandedId === role.id ? null : role.id)
              }
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
