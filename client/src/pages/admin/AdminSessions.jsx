import { useState } from "react";
import {
  Search, Trash2, RefreshCw, Clock,
  Filter, CheckCircle2, Activity,
  ChevronDown, X, Calendar
} from "lucide-react";
import { adminApi } from "../../services/api";
import { useAdminSessions } from "../../hooks/useAdminData";
import { LoadingState, ErrorState, EmptyState } from "../../components/common/DataState";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  Strong:              { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500", border: "border-emerald-100" },
  Average:             { bg: "bg-amber-50",   text: "text-amber-700",   dot: "bg-amber-500",   border: "border-amber-100"   },
  "Needs Improvement": { bg: "bg-red-50",     text: "text-red-700",     dot: "bg-red-500",     border: "border-red-100"     },
};

const scoreGradient = (s) =>
  s >= 75 ? "from-emerald-500 to-green-600" :
  s >= 45 ? "from-amber-500 to-orange-500" :
  "from-red-500 to-rose-600";

const scoreText = (s) =>
  s >= 75 ? "text-emerald-600" : s >= 45 ? "text-amber-600" : "text-red-500";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function formatTime(iso) {
  return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

// ─── Score Ring ───────────────────────────────────────────────────────────────
function ScoreRing({ score }) {
  const r = 20, circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="-rotate-90" width="56" height="56">
        <circle cx="28" cy="28" r={r} fill="none" stroke="#f1f5f9" strokeWidth="4" />
        <circle
          cx="28" cy="28" r={r} fill="none"
          stroke={score >= 75 ? "#10b981" : score >= 45 ? "#f59e0b" : "#ef4444"}
          strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className={`absolute text-xs font-black ${scoreText(score)}`}>{score}</span>
    </div>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-semibold shadow-xl transition-all ${
      toast.type === "error"
        ? "bg-red-600 text-white"
        : "bg-slate-900 text-white"
    }`}>
      <CheckCircle2 size={16} /> {toast.msg}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminSessions() {
  const { data, loading, error, refetch } = useAdminSessions();
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [deletingId,   setDeletingId]   = useState(null);
  const [toast,        setToast]        = useState(null);

  const sessions = data?.sessions || [];

  const filtered = sessions.filter((s) => {
    const matchSearch = s.userName?.toLowerCase().includes(search.toLowerCase()) ||
                        s.role?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this session permanently?")) return;
    setDeletingId(id);
    try {
      await adminApi.deleteSession(id);
      showToast("Session deleted successfully.");
      refetch();
    } catch {
      showToast("Failed to delete session.", "error");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <LoadingState message="Loading sessions…" />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;

  const avg = sessions.length
    ? Math.round(sessions.reduce((a, s) => a + s.score, 0) / sessions.length) : 0;

  const filters = ["All", "Strong", "Average", "Needs Improvement"];

  return (
    <div className="space-y-7">
      <Toast toast={toast} />

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white">
              <Activity size={16} />
            </span>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Interview Sessions</h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">All completed mock interviews across the platform.</p>
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── Summary cards ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total Sessions", value: sessions.length,                                                  gradient: "from-blue-500 to-blue-700"    },
          { label: "Avg Score",      value: avg ? `${avg}/100` : "—",                                         gradient: "from-amber-500 to-orange-600" },
          { label: "Strong",         value: sessions.filter((s) => s.status === "Strong").length,             gradient: "from-emerald-500 to-green-700" },
          { label: "Needs Work",     value: sessions.filter((s) => s.status === "Needs Improvement").length,  gradient: "from-red-500 to-rose-600"     },
        ].map((s) => (
          <div key={s.label} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-5 text-white shadow-sm ${s.gradient}`}>
            <p className="text-2xl font-black">{s.value}</p>
            <p className="mt-1 text-xs font-semibold text-white/70">{s.label}</p>
            <div className="absolute -bottom-3 -right-3 h-14 w-14 rounded-full bg-white/10" />
          </div>
        ))}
      </div>

      {/* ── Filters ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter size={14} className="shrink-0 text-slate-400" />
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-all ${
                statusFilter === f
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
            placeholder="Search candidate or role…"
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
        Showing <span className="font-bold text-slate-600">{filtered.length}</span> of {sessions.length} sessions
      </p>

      {/* ── Session list ────────────────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <EmptyState message="No sessions match your filter." />
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => {
            const cfg = STATUS_CONFIG[s.status] || STATUS_CONFIG["Average"];
            return (
              <div
                key={s.id}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 sm:flex-row sm:items-center"
              >
                {/* Left: score + info */}
                <div className="flex items-center gap-4">
                  <ScoreRing score={s.score} />
                  <div>
                    <p className="font-bold text-slate-900">{s.role || "Mock Interview"}</p>
                    <p className="text-sm text-slate-500">{s.userName}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Calendar size={11} /> {formatDate(s.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={11} /> {formatTime(s.createdAt)}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium">
                        {s.questionsCount || 6} questions
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: status + delete */}
                <div className="flex items-center gap-3">
                  <span className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${cfg.bg} ${cfg.text} ${cfg.border}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                    {s.status}
                  </span>
                  <button
                    onClick={() => handleDelete(s.id)}
                    disabled={deletingId === s.id}
                    className="rounded-xl border border-red-100 bg-red-50 p-2 text-red-500 transition hover:bg-red-100 hover:border-red-200 disabled:opacity-40"
                    aria-label="Delete session"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
