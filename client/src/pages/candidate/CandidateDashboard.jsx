import { useNavigate } from "react-router-dom";
import {
  ArrowRight, TrendingUp, Target, Flame, Clock,
  BarChart3, BookOpen, History, ChevronRight,
  CircleCheck, AlertCircle, Zap, Award, RefreshCw
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useInterviewData } from "../../hooks/useInterviewData";
import ProgressBar from "../../components/common/ProgressBar";
import { LoadingState, ErrorState } from "../../components/common/DataState";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const scoreColor = (s) => s >= 75 ? "text-emerald-600" : s >= 45 ? "text-amber-600" : "text-red-500";
const statusColors = {
  COMPLETED:   "bg-emerald-50 text-emerald-700",
  TERMINATED:  "bg-amber-50 text-amber-700",
  EXPIRED:     "bg-red-50 text-red-600",
  IN_PROGRESS: "bg-blue-50 text-blue-700",
};
const categoryColors = {
  Strong:              "bg-emerald-50 text-emerald-700",
  Average:             "bg-amber-50 text-amber-700",
  "Needs Improvement": "bg-red-50 text-red-600",
};

const QUICK_ACTIONS = [
  { label: "New Interview",     desc: "Start a fresh mock session",   path: "/candidate/interview/new", icon: <Zap size={17} />,     primary: true  },
  { label: "Practice Mode",     desc: "Topic-wise question practice", path: "/candidate/practice",      icon: <BookOpen size={17} />, primary: false },
  { label: "Interview History", desc: "All past sessions & scores",   path: "/candidate/history",       icon: <History size={17} />,  primary: false },
];

// ─── Component ────────────────────────────────────────────────────────────────
export default function CandidateDashboard() {
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const {
    sessions, loading, error, refetch,
    totalSessions, latestScore, avgScore, bestScore, streak, skillBreakdown, scoreTrend,
  } = useInterviewData();

  const firstName = user?.name?.split(" ")[0] || "there";
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  if (loading) return <LoadingState message="Loading your dashboard…" />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;

  const latestSession = sessions.find((s) => s.status === "COMPLETED" || s.status === "TERMINATED");
  const getScore = (s) => s.report?.finalScore ?? s.score ?? 0;

  const statCards = [
    { label: "Latest Score",    value: latestScore != null ? `${latestScore}/100` : "—",  sub: "Most recent session",   icon: <Target size={18} />,   tone: "blue"   },
    { label: "Avg Score",       value: totalSessions ? `${avgScore}/100` : "—",           sub: `Over ${totalSessions} sessions`, icon: <Award size={18} />,    tone: "amber"  },
    { label: "Practice Streak", value: streak ? `${streak} Day${streak > 1 ? "s" : ""}` : "—", sub: "Consecutive days",  icon: <Flame size={18} />,    tone: "orange" },
    { label: "Total Sessions",  value: totalSessions || "—",                              sub: "Since you joined",      icon: <BarChart3 size={18} />, tone: "green"  },
  ];

  const tones = {
    blue:   "bg-blue-50 text-blue-600",
    amber:  "bg-amber-50 text-amber-600",
    orange: "bg-orange-50 text-orange-600",
    green:  "bg-emerald-50 text-emerald-600",
  };

  // Improvement tips from latest report
  const tips = latestSession?.report ? [
    ...(latestSession.report.weaknesses || []).map((w) => ({ text: w, type: "warn" })),
    ...(latestSession.report.strengths  || []).slice(0, 2).map((s) => ({ text: s, type: "ok" })),
  ].slice(0, 4) : [
    { text: "Complete your first interview to get personalized improvement tips.", type: "ok" },
  ];

  return (
    <div className="space-y-7">

      {/* ── Welcome banner ──────────────────────────────────────────────── */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 px-7 py-7 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-8 right-24 h-32 w-32 rounded-full bg-white/5" />
        <div className="relative flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-medium text-blue-200">{greeting},</p>
            <h1 className="mt-1 text-3xl font-black tracking-tight">{firstName} 👋</h1>
            <p className="mt-2 max-w-md text-sm text-blue-100">
              {totalSessions > 0
                ? `Your avg score is ${avgScore}/100 across ${totalSessions} session${totalSessions > 1 ? "s" : ""}. Keep practicing!`
                : "Start your first mock interview to get AI-powered feedback and scores."}
            </p>
          </div>
          <button
            onClick={() => navigate("/candidate/interview/new")}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 shadow transition hover:bg-blue-50 active:scale-95"
          >
            Start New Interview <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* ── Stat cards ──────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <div key={s.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{s.label}</p>
              <span className={`rounded-xl p-2 ${tones[s.tone]}`}>{s.icon}</span>
            </div>
            <p className="mt-3 text-3xl font-black text-slate-900">{s.value}</p>
            <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-400">
              <TrendingUp size={11} /> {s.sub}
            </p>
          </div>
        ))}
      </div>

      {/* ── Main grid ───────────────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-3">

        {/* Skill breakdown */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Skill Breakdown</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {skillBreakdown.length > 0 ? "Based on your last session" : "Complete an interview to see breakdown"}
              </p>
            </div>
            {latestSession && (
              <button
                onClick={() => navigate(`/candidate/scorecard?session=${latestSession._id || latestSession.id}`)}
                className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                Full report <ChevronRight size={12} />
              </button>
            )}
          </div>
          {skillBreakdown.length > 0 ? (
            <div className="space-y-4">
              {skillBreakdown.map((s) => (
                <div key={s.label}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{s.label}</span>
                    <span className={`font-bold ${scoreColor(s.score)}`}>{s.score}%</span>
                  </div>
                  <ProgressBar value={s.score} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
              No data yet — complete an interview first.
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-bold text-slate-900">Quick Actions</h2>
          <div className="space-y-2.5">
            {QUICK_ACTIONS.map((a) => (
              <button
                key={a.label}
                onClick={() => navigate(a.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left transition active:scale-95 ${
                  a.primary
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "border border-slate-100 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className={`shrink-0 ${a.primary ? "text-blue-100" : "text-blue-500"}`}>{a.icon}</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{a.label}</p>
                  <p className={`truncate text-xs ${a.primary ? "text-blue-200" : "text-slate-400"}`}>{a.desc}</p>
                </div>
                <ChevronRight size={14} className={`ml-auto shrink-0 ${a.primary ? "text-blue-200" : "text-slate-300"}`} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Bottom grid ─────────────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Recent sessions */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Recent Sessions</h2>
            <button
              onClick={() => navigate("/candidate/history")}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              View all <ChevronRight size={12} />
            </button>
          </div>
          {sessions.length === 0 ? (
            <div className="flex h-28 items-center justify-center rounded-xl bg-slate-50 text-sm text-slate-400">
              No sessions yet.
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.slice(0, 4).map((s) => {
                const score    = getScore(s);
                const category = s.report?.category || s.status;
                const sid      = s._id || s.id;
                return (
                  <div
                    key={sid}
                    className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3 transition hover:bg-slate-50"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{s.targetRole || "Mock Interview"}</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={10} /> {new Date(s.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {category && (
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${categoryColors[category] || statusColors[s.status] || "bg-slate-100 text-slate-600"}`}>
                          {category}
                        </span>
                      )}
                      <span className={`text-lg font-black ${scoreColor(score)}`}>{score || "—"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Improvement tips */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-bold text-slate-900">Improvement Areas</h2>
          <div className="space-y-3">
            {tips.map((item, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-slate-100 px-4 py-3">
                {item.type === "ok"
                  ? <CircleCheck size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                  : <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-500" />
                }
                <p className="text-sm leading-5 text-slate-600">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
