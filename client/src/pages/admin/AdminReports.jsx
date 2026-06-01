import { useState } from "react";
import { FileText, RefreshCw, Clock, ChevronRight, TrendingUp, TrendingDown, Target, Calendar } from "lucide-react";
import { useAdminSessions } from "../../hooks/useAdminData";
import { LoadingState, ErrorState, EmptyState } from "../../components/common/DataState";
import ProgressBar from "../../components/common/ProgressBar";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const STATUS_CONFIG = {
  Strong:              { bg: "bg-emerald-50", text: "text-emerald-700", badge: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  Average:             { bg: "bg-amber-50",   text: "text-amber-700",   badge: "bg-amber-100 text-amber-700",     dot: "bg-amber-500"   },
  "Needs Improvement": { bg: "bg-red-50",     text: "text-red-700",     badge: "bg-red-100 text-red-700",         dot: "bg-red-500"     },
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Score Arc ────────────────────────────────────────────────────────────────
function ScoreArc({ score }) {
  const r = 40, circ = Math.PI * r; // half circle
  const offset = circ - (score / 100) * circ;
  const color = score >= 75 ? "#10b981" : score >= 45 ? "#f59e0b" : "#ef4444";
  return (
    <div className="relative flex h-24 w-24 items-end justify-center overflow-hidden">
      <svg width="96" height="56" viewBox="0 0 96 56">
        <path d="M 8 48 A 40 40 0 0 1 88 48" fill="none" stroke="#f1f5f9" strokeWidth="8" strokeLinecap="round" />
        <path
          d="M 8 48 A 40 40 0 0 1 88 48"
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute bottom-0 text-xl font-black" style={{ color }}>{score}</span>
    </div>
  );
}

// ─── Parameter Bar ────────────────────────────────────────────────────────────
function ParamBar({ label, value }) {
  const color = value >= 75 ? "bg-emerald-500" : value >= 45 ? "bg-amber-500" : "bg-red-500";
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="font-medium capitalize text-slate-700">{label.replace(/([A-Z])/g, " $1")}</span>
        <span className={`font-bold ${value >= 75 ? "text-emerald-600" : value >= 45 ? "text-amber-600" : "text-red-500"}`}>{value}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminReports() {
  const { data, loading, error, refetch } = useAdminSessions();
  const [selected, setSelected] = useState(null);

  const sessions = data?.sessions || [];

  if (loading) return <LoadingState message="Loading reports…" />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;

  const report = selected?.report;
  const cfg    = selected ? (STATUS_CONFIG[selected.status] || STATUS_CONFIG["Average"]) : null;

  return (
    <div className="space-y-7">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <FileText size={16} />
            </span>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Reports</h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">View detailed scorecard reports for any session.</p>
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">

        {/* ── Session list ────────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
            {sessions.length} Sessions
          </p>
          {sessions.length === 0 ? (
            <EmptyState message="No sessions yet." icon={<FileText size={28} />} />
          ) : (
            <div className="space-y-2 overflow-y-auto" style={{ maxHeight: "70vh" }}>
              {sessions.map((s) => {
                const c = STATUS_CONFIG[s.status] || STATUS_CONFIG["Average"];
                const isActive = selected?.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelected(s)}
                    className={`group w-full rounded-2xl border p-4 text-left transition-all duration-200 ${
                      isActive
                        ? "border-blue-200 bg-blue-50 shadow-sm"
                        : "border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900">{s.userName}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-400">{s.role || "Mock Interview"}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${c.badge}`}>
                        {s.score}/100
                      </span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className={`flex items-center gap-1 text-xs font-medium ${c.text}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
                        {s.status}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Calendar size={10} /> {formatDate(s.createdAt)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Report detail ───────────────────────────────────────────── */}
        <div className="lg:col-span-3">
          {!selected ? (
            <div className="flex h-full min-h-[50vh] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white text-slate-400">
              <div className="rounded-2xl bg-slate-100 p-5">
                <FileText size={32} className="text-slate-300" />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-500">Select a session to view its report</p>
              <p className="mt-1 text-xs text-slate-400">Click any session from the list on the left</p>
            </div>
          ) : !report ? (
            <div className="flex h-full min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white text-slate-400">
              <FileText size={28} className="text-slate-300" />
              <p className="mt-3 text-sm font-medium">No detailed report available for this session.</p>
            </div>
          ) : (
            <div className="space-y-4">

              {/* Score header */}
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-6 text-white">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-violet-600/20" />
                <div className="relative flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{selected.role || "Mock Interview"}</p>
                    <p className="mt-1 text-lg font-bold text-white">{selected.userName}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${cfg?.badge}`}>
                        {report.category || selected.status}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={11} /> {formatDate(selected.createdAt)}
                      </span>
                    </div>
                    {report.hiringReadiness && (
                      <p className="mt-3 text-sm text-slate-300">{report.hiringReadiness}</p>
                    )}
                  </div>
                  <div className="shrink-0 text-center">
                    <ScoreArc score={report.finalScore} />
                    <p className="mt-1 text-xs text-slate-400">out of 100</p>
                  </div>
                </div>
              </div>

              {/* Parameters */}
              {report.parameterScores && Object.keys(report.parameterScores).length > 0 && (
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                  <div className="mb-4 flex items-center gap-2">
                    <Target size={15} className="text-blue-600" />
                    <p className="font-bold text-slate-900">Evaluation Parameters</p>
                  </div>
                  <div className="space-y-4">
                    {Object.entries(report.parameterScores).map(([k, v]) => (
                      <ParamBar key={k} label={k} value={v} />
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths / Weaknesses */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <TrendingUp size={15} className="text-emerald-600" />
                    <p className="font-bold text-emerald-700">Strengths</p>
                  </div>
                  {(report.strengths || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No strengths recorded.</p>
                  ) : (
                    <ul className="space-y-2">
                      {report.strengths.map((s, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="rounded-2xl border border-red-100 bg-red-50/50 p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <TrendingDown size={15} className="text-red-600" />
                    <p className="font-bold text-red-700">Areas to Improve</p>
                  </div>
                  {(report.weaknesses || []).length === 0 ? (
                    <p className="text-xs text-slate-400">No weaknesses recorded.</p>
                  ) : (
                    <ul className="space-y-2">
                      {report.weaknesses.map((w, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                          {w}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Overall feedback */}
              {report.overallFeedback && (
                <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
                  <p className="mb-2 font-bold text-blue-700">Overall Feedback</p>
                  <p className="text-sm leading-relaxed text-slate-700">{report.overallFeedback}</p>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
