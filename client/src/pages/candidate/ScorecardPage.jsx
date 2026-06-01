import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Award, TrendingUp, TrendingDown, Target,
  CheckCircle2, AlertCircle, BarChart3,
  ChevronRight, Loader2, RefreshCw
} from "lucide-react";
import { interviewApi } from "../../services/api";
import { LoadingState, ErrorState } from "../../components/common/DataState";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const scoreColor = (s) => s >= 75 ? "text-emerald-600" : s >= 45 ? "text-amber-600" : "text-red-500";
const scoreBg    = (s) => s >= 75 ? "from-emerald-500 to-green-600" : s >= 45 ? "from-amber-500 to-orange-500" : "from-red-500 to-rose-600";

function ParamBar({ label, value }) {
  const color = value >= 75 ? "bg-emerald-500" : value >= 45 ? "bg-amber-500" : "bg-red-500";
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-medium capitalize text-slate-700">{label.replace(/([A-Z])/g, " $1")}</span>
        <span className={`font-bold ${scoreColor(value)}`}>{value}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function ScorecardPage() {
  const navigate      = useNavigate();
  const [searchParams] = useSearchParams();

  const [scorecard, setScorecard] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  useEffect(() => {
    async function load() {
      // Try sessionStorage first (just finished interview)
      const stored = sessionStorage.getItem("scorecardData");
      if (stored) {
        try {
          const { sessionId, report } = JSON.parse(stored);
          // Fetch full scorecard from backend
          const { data } = await interviewApi.getScorecard(sessionId);
          setScorecard(data.scorecard);
          sessionStorage.removeItem("scorecardData");
          setLoading(false);
          return;
        } catch { /* fall through to URL param */ }
      }

      // Try URL param ?session=xxx
      const sid = searchParams.get("session");
      if (sid) {
        try {
          const { data } = await interviewApi.getScorecard(sid);
          setScorecard(data.scorecard);
        } catch (err) {
          setError(err.response?.data?.message || "Failed to load scorecard.");
        }
        setLoading(false);
        return;
      }

      // No session found
      setError("No scorecard found. Complete an interview first.");
      setLoading(false);
    }
    load();
  }, [searchParams]);

  if (loading) return <LoadingState message="Loading your scorecard…" />;
  if (error)   return (
    <ErrorState message={error} onRetry={() => navigate("/candidate/interview/new")} />
  );
  if (!scorecard) return null;

  const { report } = scorecard;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Interview Scorecard</h1>
          <p className="mt-1 text-sm text-slate-500">
            {scorecard.targetRole} · {scorecard.totalQuestions} questions answered
          </p>
        </div>
        <button
          onClick={() => navigate("/candidate/interview/new")}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          New Interview <ChevronRight size={14} />
        </button>
      </div>

      {/* Score hero */}
      <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br p-6 text-white shadow-sm ${scoreBg(report.finalScore)}`}>
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-white/70">Final Score</p>
            <div className="mt-1 flex items-end gap-2">
              <span className="text-6xl font-black">{report.finalScore}</span>
              <span className="mb-2 text-2xl text-white/60">/100</span>
            </div>
            <span className="mt-2 inline-block rounded-full bg-white/20 px-3 py-1 text-sm font-bold backdrop-blur-sm">
              {report.category}
            </span>
          </div>
          <div className="rounded-2xl bg-white/20 p-4 backdrop-blur-sm">
            <Award size={32} className="text-white" />
          </div>
        </div>
        <p className="relative mt-4 text-sm text-white/80">{report.hiringReadiness}</p>
        <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-white/10" />
      </div>

      {/* Parameter scores */}
      {report.parameterScores && (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <Target size={16} className="text-blue-600" />
            <h2 className="font-bold text-slate-900">Evaluation Parameters</h2>
          </div>
          <div className="space-y-4">
            {Object.entries(report.parameterScores).map(([k, v]) => (
              <ParamBar key={k} label={k} value={v} />
            ))}
          </div>
        </div>
      )}

      {/* Strengths & Weaknesses */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-5">
          <div className="mb-3 flex items-center gap-2">
            <TrendingUp size={15} className="text-emerald-600" />
            <h3 className="font-bold text-emerald-700">Strengths</h3>
          </div>
          <ul className="space-y-2">
            {(report.strengths || []).map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-emerald-500" /> {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-red-100 bg-red-50/50 p-5">
          <div className="mb-3 flex items-center gap-2">
            <TrendingDown size={15} className="text-red-600" />
            <h3 className="font-bold text-red-700">Areas to Improve</h3>
          </div>
          <ul className="space-y-2">
            {(report.weaknesses || []).map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <AlertCircle size={13} className="mt-0.5 shrink-0 text-red-500" /> {w}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Overall feedback */}
      {report.overallFeedback && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-5">
          <div className="mb-2 flex items-center gap-2">
            <BarChart3 size={15} className="text-blue-600" />
            <h3 className="font-bold text-blue-700">Overall Feedback</h3>
          </div>
          <p className="text-sm leading-relaxed text-slate-700">{report.overallFeedback}</p>
        </div>
      )}

      {/* Actionable feedback */}
      {report.actionableFeedback?.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="mb-3 font-bold text-slate-900">Action Plan</h3>
          <ul className="space-y-2">
            {report.actionableFeedback.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{i + 1}</span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Per-question breakdown */}
      {scorecard.answers?.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h3 className="font-bold text-slate-900">Question Breakdown</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {scorecard.answers.map((a, i) => (
              <div key={i} className="px-6 py-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-slate-800">Q{i + 1}: {a.question}</p>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{a.answer || "No answer submitted"}</p>
                    <p className="mt-1.5 text-xs text-slate-400 italic">{a.feedback}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`text-lg font-black ${scoreColor(a.score)}`}>{a.score}</span>
                    <p className="text-xs text-slate-400">{a.timeTaken}s{a.isTimeUp ? " ⏰" : ""}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
