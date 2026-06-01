import { useState } from "react";
import {
  Search, Shield, UserRound, Trash2,
  RefreshCw, ChevronDown, CheckCircle2,
  Users, Crown, X, MoreVertical
} from "lucide-react";
import { adminApi } from "../../services/api";
import { useAdminUsers } from "../../hooks/useAdminData";
import { LoadingState, ErrorState, EmptyState } from "../../components/common/DataState";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const ROLE_CONFIG = {
  admin:     { bg: "bg-purple-50", text: "text-purple-700", border: "border-purple-100", dot: "bg-purple-500" },
  candidate: { bg: "bg-blue-50",   text: "text-blue-700",   border: "border-blue-100",   dot: "bg-blue-500"   },
};

const AVATAR_COLORS = [
  "from-blue-500 to-indigo-600",
  "from-violet-500 to-purple-600",
  "from-emerald-500 to-green-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-teal-600",
];

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getAvatarColor(name) {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx];
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-semibold shadow-xl ${
      toast.type === "error" ? "bg-red-600 text-white" : "bg-slate-900 text-white"
    }`}>
      <CheckCircle2 size={16} /> {toast.msg}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminUsers() {
  const { data, loading, error, refetch } = useAdminUsers();
  const [search,     setSearch]     = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [actionId,   setActionId]   = useState(null);
  const [toast,      setToast]      = useState(null);

  const users = data?.users || [];

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
                        u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole   = roleFilter === "All" || u.role === roleFilter.toLowerCase();
    return matchSearch && matchRole;
  });

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleRoleChange(userId, newRole) {
    setActionId(userId);
    try {
      await adminApi.updateUserRole(userId, newRole);
      showToast(`Role updated to ${newRole}.`);
      refetch();
    } catch {
      showToast("Failed to update role.", "error");
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(userId, name) {
    if (!window.confirm(`Delete user "${name}"? This will also remove all their sessions.`)) return;
    setActionId(userId);
    try {
      await adminApi.deleteUser(userId);
      showToast(`User "${name}" deleted.`);
      refetch();
    } catch {
      showToast("Failed to delete user.", "error");
    } finally {
      setActionId(null);
    }
  }

  if (loading) return <LoadingState message="Loading users…" />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;

  const admins     = users.filter((u) => u.role === "admin").length;
  const candidates = users.filter((u) => u.role === "candidate").length;

  return (
    <div className="space-y-7">
      <Toast toast={toast} />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Users size={16} />
            </span>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Users</h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">Manage candidate accounts and admin roles.</p>
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── Summary ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 p-5 text-white shadow-sm">
          <p className="text-2xl font-black">{users.length}</p>
          <p className="mt-1 text-xs font-semibold text-white/70">Total Users</p>
          <div className="absolute -bottom-3 -right-3 h-14 w-14 rounded-full bg-white/10" />
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 p-5 text-white shadow-sm">
          <p className="text-2xl font-black">{candidates}</p>
          <p className="mt-1 text-xs font-semibold text-white/70">Candidates</p>
          <div className="absolute -bottom-3 -right-3 h-14 w-14 rounded-full bg-white/10" />
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-500 to-purple-700 p-5 text-white shadow-sm">
          <p className="text-2xl font-black">{admins}</p>
          <p className="mt-1 text-xs font-semibold text-white/70">Admins</p>
          <div className="absolute -bottom-3 -right-3 h-14 w-14 rounded-full bg-white/10" />
        </div>
      </div>

      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-2">
          {["All", "Candidate", "Admin"].map((f) => (
            <button
              key={f}
              onClick={() => setRoleFilter(f)}
              className={`rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-all ${
                roleFilter === f
                  ? "bg-blue-600 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:w-64"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Results count ───────────────────────────────────────────────── */}
      <p className="text-xs font-medium text-slate-400">
        Showing <span className="font-bold text-slate-600">{filtered.length}</span> of {users.length} users
      </p>

      {/* ── Table ───────────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <EmptyState message="No users match your filter." icon={<UserRound size={32} />} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-widest text-slate-400">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((u) => {
                  const cfg = ROLE_CONFIG[u.role] || ROLE_CONFIG.candidate;
                  return (
                    <tr key={u.id} className="group transition-colors hover:bg-slate-50/60">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-sm ${getAvatarColor(u.name)}`}>
                            {u.name.charAt(0).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-semibold text-slate-900">{u.name}</p>
                            {u.role === "admin" && (
                              <span className="flex items-center gap-1 text-xs text-purple-600">
                                <Crown size={10} /> Admin
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">{formatDate(u.createdAt)}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          {/* Role select */}
                          <div className="relative">
                            <select
                              value={u.role}
                              disabled={actionId === u.id}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="appearance-none rounded-xl border border-slate-200 bg-white py-1.5 pl-3 pr-7 text-xs font-semibold text-slate-700 outline-none transition hover:bg-slate-50 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 disabled:opacity-50"
                            >
                              <option value="candidate">Candidate</option>
                              <option value="admin">Admin</option>
                            </select>
                            <ChevronDown size={11} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
                          </div>
                          {/* Delete */}
                          <button
                            onClick={() => handleDelete(u.id, u.name)}
                            disabled={actionId === u.id}
                            className="rounded-xl border border-red-100 bg-red-50 p-1.5 text-red-500 transition hover:bg-red-100 hover:border-red-200 disabled:opacity-40"
                            aria-label="Delete user"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div className="border-t border-slate-100 bg-slate-50/50 px-6 py-3">
            <p className="text-xs text-slate-400">
              {filtered.length} user{filtered.length !== 1 ? "s" : ""} displayed
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
