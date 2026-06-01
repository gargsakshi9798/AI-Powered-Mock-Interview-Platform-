import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock, ChevronRight, Search, Filter,
  TrendingUp, TrendingDown, Minus, RefreshCw, X
} from "lucide-react";
import { useInterviewData } from "../../hooks/useInterviewData";
import { LoadingState, ErrorState, EmptyState } from "../../components/common/DataState";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const scoreColor = (s) => s >= 75 ? "text-emerald-600" : s >= 45 ? "text-amber-600" : "text-red-500";

const STATUS_CFG = {
  COMPLETED:   { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100", label: "Completed"   },
  TERMINATED:  { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-100",   label: "Terminated"  },
  EXPIRED:     { bg: "bg-red-50",     text: "text-red-600",     border: "border-red-100",      label: "Expired"     },
  IN_PROGRESS: { bg: "bg-blue-50",    text: "text-blue-700",    border: "border-blue-100",     label: "In Progress" },
};

const CATEGORY_CFG = {
  Strong:              { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-100" },
  Average:             { bg: "bg-amber-50",   text: "text-amber-700",   border: "border-amber-100"   },
  "Needs Improvement": { bg: "bg-red-50",     text: "text-red-600",     border: "border-red-100"     },
};

function TrendIcon({ prev, curr }) {
  if (prev == null || curr == null) return <Minus size={13} className="text-slate-400" />;
  if (curr > prev) return <TrendingUp  size={13} className="text-emerald-500" />;
  if (curr < prev) return <TrendingDown size={13} className="text-red-400" />;
  return <Minus size={13} className="text-slate-400" />;
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function InterviewHistory() {
  const navigate = useNavigate();
  const { sessions, loading, error, refetch, totalSessions, avgScore, bestScore } = useInterviewData();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const getScore = (s) => s.report?.finalScore ?? s.score ?? 0;

  const filtered = sessions.filter((s) => {
    const matchSearch = (s.targetRole || "").toLowerCase().includes(search.toLowerCase());
    const matchFilter =
      filter === "All" ||
      (filter === "Completed"   && s.status === "COMPLETED")   ||
      (filter === "Terminated"  && s.status === "TERMINATED")  ||
      (filter === "In Progress" && s.status === "IN_PROGRESS");
    return matchSearch && matchFilter;
  });

  if (loading) return <LoadingState message="Loading interview history…" />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Interview History</h1>
          <p className="mt-1 text-sm text-slate-500">All your past mock interview sessions and scores.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={refetch}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            <RefreshCw size={13} />
          </button>
          <button
            onClick={() => navigate("/candidate/interview/new")}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            New Interview <ChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Sessions", value: totalSessions || "—" },
          { label: "Average Score",  value: totalSessions ? `${avgScore}/100` : "—" },
          { label: "Best Score",     value: totalSessions ? `${bestScore}/100` : "—" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-100 bg-white px-5 py-4 text-center shadow-sm">
            <p className="text-2xl font-black text-blue-600">{s.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <Filter size={13} className="shrink-0 text-slate-400" />
          {["All", "Completed", "Terminated", "In Progress"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-sm font-semibold transition ${
                filter === f ? "bg-blue-600 text-white shadow-sm" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by role…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:w-56"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={12} />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState message={sessions.length === 0 ? "No interviews yet. Start your first one!" : "No sessions match your filter."} />
      ) : (
        <div className="space-y-3">
          {filtered.map((s, i) => {
            const score    = getScore(s);
            const prevScore = i < filtered.length - 1 ? getScore(filtered[i + 1]) : null;
            const category = s.report?.category;
            const catCfg   = category ? CATEGORY_CFG[category] : null;
            const stsCfg   = STATUS_CFG[s.status] || STATUS_CFG.COMPLETED;
            const sid      = s._id || s.id;

            return (
              <div
                key={sid}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md sm:flex-row sm:items-center"
              >
                {/* Score badge + info */}
                <div className="flex items-start gap-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-lg font-black ${scoreColor(score)}`}>
                    {score || "—"}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{s.targetRole || "Mock Interview"}</p>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1"><Clock size={10} /> {formatDate(s.createdAt)}</span>
                      {s.answers?.length > 0 && <span>{s.answers.length} questions</span>}
                    </div>
                  </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-2.5">
                  <TrendIcon prev={prevScore} curr={score} />

                  {/* Category badge */}
                  {catCfg && (
                    <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${catCfg.bg} ${catCfg.text} ${catCfg.border}`}>
                      {category}
                    </span>
                  )}

                  {/* Status badge */}
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${stsCfg.bg} ${stsCfg.text} ${stsCfg.border}`}>
                    {stsCfg.label}
                  </span>

                  {/* View report */}
                  {(s.status === "COMPLETED" || s.status === "TERMINATED") && (
                    <button
                      onClick={() => navigate(`/candidate/scorecard?session=${sid}`)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                      Report <ChevronRight size={12} />
                    </button>
                  )}

                  {/* Resume active session */}
                  {s.status === "IN_PROGRESS" && (
                    <button
                      onClick={() => navigate("/candidate/interview/live", { state: { sessionId: sid } })}
                      className="flex items-center gap-1 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      Resume <ChevronRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
