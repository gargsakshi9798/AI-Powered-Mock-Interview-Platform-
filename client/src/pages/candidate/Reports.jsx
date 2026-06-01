import { useNavigate } from "react-router-dom";
import {
  BarChart3, ChevronRight, TrendingUp, TrendingDown,
  Clock, FileText, AlertCircle, CircleCheck, ArrowRight,
  RefreshCw, Minus
} from "lucide-react";
import { useInterviewData } from "../../hooks/useInterviewData";
import { LoadingState, ErrorState, EmptyState } from "../../components/common/DataState";
import ProgressBar from "../../components/common/ProgressBar";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const scoreColor = (s) => s >= 75 ? "text-emerald-600" : s >= 45 ? "text-amber-600" : "text-red-500";
const scoreBg    = (s) => s >= 75 ? "from-emerald-500 to-green-600" : s >= 45 ? "from-amber-500 to-orange-500" : "from-red-500 to-rose-600";

const CATEGORY_STYLE = {
  Strong:              "bg-emerald-50 text-emerald-700",
  Average:             "bg-amber-50 text-amber-700",
  "Needs Improvement": "bg-red-50 text-red-600",
};

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function Reports() {
  const navigate = useNavigate();
  const { sessions, loading, error, refetch, scoreTrend } = useInterviewData();

  if (loading) return <LoadingState message="Loading reports…" />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;

  // Only completed/terminated sessions have reports
  const completed = sessions.filter((s) => s.status === "COMPLETED" || s.status === "TERMINATED");
  const latest    = completed[0] || null;
  const report    = latest?.report || null;

  const getScore = (s) => s.report?.finalScore ?? 0;

  // Parameter scores from latest report
  const parameters = report?.parameterScores
    ? Object.entries(report.parameterScores).map(([k, v]) => ({
        label: k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, " $1"),
        score: v,
      }))
    : [];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Reports</h1>
          <p className="mt-1 text-sm text-slate-500">
            Performance analysis and feedback from your interview sessions.
          </p>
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

      {/* No sessions yet */}
      {completed.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            message="No completed interviews yet. Start your first mock interview to see your report here."
            icon={<FileText size={32} />}
          />
          <div className="flex justify-center">
            <button
              onClick={() => navigate("/candidate/interview/new")}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Start First Interview <ChevronRight size={14} />
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Latest report hero */}
          <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-white shadow-sm ${scoreBg(getScore(latest))}`}>
            <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />
            <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <p className="text-sm font-medium text-white/70">Latest Report</p>
                <h2 className="mt-1 text-2xl font-black">{latest.targetRole || "Mock Interview"}</h2>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-white/70">
                  <span className="flex items-center gap-1">
                    <Clock size={12} /> {formatDate(latest.createdAt)}
                  </span>
                  {latest.answers?.length > 0 && (
                    <span className="flex items-center gap-1">
                      <FileText size={12} /> {latest.answers.length} questions
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-5xl font-black">{getScore(latest)}</p>
                  <p className="text-sm text-white/60">/100</p>
                </div>
                {report?.category && (
                  <span className={`rounded-xl px-3 py-1.5 text-sm font-bold ${CATEGORY_STYLE[report.category] || "bg-white/20 text-white"}`}>
                    {report.category}
                  </span>
                )}
              </div>
            </div>
            {report?.hiringReadiness && (
              <p className="relative mt-3 text-sm text-white/80">{report.hiringReadiness}</p>
            )}
            <button
              onClick={() => navigate(`/candidate/scorecard?session=${latest._id || latest.id}`)}
              className="relative mt-4 flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/30 backdrop-blur-sm"
            >
              View Full Scorecard <ArrowRight size={14} />
            </button>
          </div>

          {/* Main grid */}
          <div className="grid gap-6 lg:grid-cols-2">

            {/* Evaluation parameters */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <BarChart3 size={16} className="text-blue-600" />
                <h3 className="font-bold text-slate-900">Evaluation Parameters</h3>
              </div>
              {parameters.length > 0 ? (
                <div className="space-y-4">
                  {parameters.map((p) => (
                    <div key={p.label}>
                      <div className="mb-1.5 flex justify-between text-sm">
                        <span className="font-medium text-slate-700">{p.label}</span>
                        <span className={`font-bold ${scoreColor(p.score)}`}>{p.score}%</span>
                      </div>
                      <ProgressBar value={p.score} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex h-32 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
                  No parameter data available.
                </div>
              )}
            </div>

            {/* Score trend */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="mb-5 flex items-center gap-2">
                <TrendingUp size={16} className="text-blue-600" />
                <h3 className="font-bold text-slate-900">Score Trend</h3>
              </div>
              {scoreTrend.length === 0 ? (
                <div className="flex h-32 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
                  Complete more interviews to see your trend.
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    {scoreTrend.map((h, i) => {
                      const prev  = scoreTrend[i - 1];
                      const delta = prev ? h.score - prev.score : null;
                      return (
                        <div key={i} className="flex items-center gap-3">
                          <span className="w-14 shrink-0 text-xs font-medium text-slate-400">{h.date}</span>
                          <div className="flex-1">
                            <ProgressBar value={h.score} />
                          </div>
                          <span className={`w-8 text-right text-sm font-bold ${scoreColor(h.score)}`}>{h.score}</span>
                          {delta !== null && (
                            <span className={`flex items-center gap-0.5 text-xs font-semibold w-8 ${delta > 0 ? "text-emerald-500" : delta < 0 ? "text-red-400" : "text-slate-400"}`}>
                              {delta > 0 ? <TrendingUp size={11} /> : delta < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
                              {delta !== 0 ? Math.abs(delta) : ""}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {scoreTrend.length >= 2 && (
                    <p className="mt-4 text-xs text-slate-400">
                      {(() => {
                        const diff = scoreTrend[scoreTrend.length - 1].score - scoreTrend[0].score;
                        return diff >= 0
                          ? `↑ +${diff} points over ${scoreTrend.length} sessions`
                          : `↓ ${diff} points over ${scoreTrend.length} sessions`;
                      })()}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          {report && (
            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6">
                <div className="mb-4 flex items-center gap-2">
                  <CircleCheck size={15} className="text-emerald-600" />
                  <h3 className="font-bold text-emerald-700">Strengths</h3>
                </div>
                {(report.strengths || []).length === 0 ? (
                  <p className="text-sm text-slate-400">No strengths recorded.</p>
                ) : (
                  <ul className="space-y-3">
                    {report.strengths.map((s, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <CircleCheck size={14} className="mt-0.5 shrink-0 text-emerald-500" /> {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-red-100 bg-red-50/50 p-6">
                <div className="mb-4 flex items-center gap-2">
                  <AlertCircle size={15} className="text-red-600" />
                  <h3 className="font-bold text-red-700">Areas to Improve</h3>
                </div>
                {(report.weaknesses || []).length === 0 ? (
                  <p className="text-sm text-slate-400">No weaknesses recorded.</p>
                ) : (
                  <ul className="space-y-3">
                    {report.weaknesses.map((w, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <AlertCircle size={14} className="mt-0.5 shrink-0 text-amber-500" /> {w}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}

          {/* Overall feedback */}
          {report?.overallFeedback && (
            <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
              <div className="mb-2 flex items-center gap-2">
                <BarChart3 size={14} className="text-blue-600" />
                <h3 className="font-bold text-blue-700">Overall Feedback</h3>
              </div>
              <p className="text-sm leading-relaxed text-slate-700">{report.overallFeedback}</p>
            </div>
          )}

          {/* All sessions list */}
          {completed.length > 1 && (
            <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
              <div className="border-b border-slate-100 px-6 py-4">
                <h3 className="font-bold text-slate-900">All Sessions</h3>
              </div>
              <div className="divide-y divide-slate-50">
                {completed.map((s) => {
                  const sc  = getScore(s);
                  const sid = s._id || s.id;
                  return (
                    <div key={sid} className="flex items-center justify-between px-6 py-4 transition hover:bg-slate-50">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{s.targetRole || "Mock Interview"}</p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                          <Clock size={10} /> {formatDate(s.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-lg font-black ${scoreColor(sc)}`}>{sc}</span>
                        {s.report?.category && (
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${CATEGORY_STYLE[s.report.category] || "bg-slate-100 text-slate-600"}`}>
                            {s.report.category}
                          </span>
                        )}
                        <button
                          onClick={() => navigate(`/candidate/scorecard?session=${sid}`)}
                          className="flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                        >
                          View <ChevronRight size={11} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CTA */}
          <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-6 text-center">
            <p className="font-semibold text-slate-800">Ready to improve your score?</p>
            <p className="mt-1 text-sm text-slate-500">
              Start a new session and apply the feedback from this report.
            </p>
            <button
              onClick={() => navigate("/candidate/interview/new")}
              className="mx-auto mt-4 flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              Start New Interview <ChevronRight size={14} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
