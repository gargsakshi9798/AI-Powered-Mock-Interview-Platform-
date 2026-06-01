import { RefreshCw, TrendingUp, Users, Award, BarChart3, Activity, Target } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area
} from "recharts";
import { useAdminStats, useAdminSessions } from "../../hooks/useAdminData";
import { LoadingState, ErrorState } from "../../components/common/DataState";

const COLORS = ["#16a34a", "#d97706", "#dc2626"];
const RCOLORS = ["#10b981", "#f59e0b", "#ef4444"];

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function ChartTooltip({ active, payload, label, unit = "" }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg">
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <p className="text-sm font-bold text-blue-600">{payload[0].value}{unit}</p>
      </div>
    );
  }
  return null;
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ label, value, icon, gradient, sub }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 shadow-sm ${gradient}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-white/70">{label}</p>
          <p className="mt-2 text-3xl font-black text-white">{value ?? "—"}</p>
          {sub && <p className="mt-1 text-xs text-white/60">{sub}</p>}
        </div>
        <span className="rounded-xl bg-white/20 p-2.5 text-white backdrop-blur-sm">{icon}</span>
      </div>
      <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-white/5" />
    </div>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
function SectionHeader({ title, sub }) {
  return (
    <div className="mb-5">
      <h2 className="font-bold text-slate-900">{title}</h2>
      {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminAnalytics() {
  const statsRes    = useAdminStats();
  const sessionsRes = useAdminSessions();

  const loading = statsRes.loading || sessionsRes.loading;
  const error   = statsRes.error   || sessionsRes.error;

  if (loading) return <LoadingState message="Loading analytics…" />;
  if (error)   return <ErrorState message={error} onRetry={() => { statsRes.refetch(); sessionsRes.refetch(); }} />;

  const stats    = statsRes.data?.stats;
  const sessions = sessionsRes.data?.sessions || [];

  // Score distribution buckets
  const buckets = [
    { range: "0–20",   count: sessions.filter((s) => s.score <= 20).length },
    { range: "21–40",  count: sessions.filter((s) => s.score > 20 && s.score <= 40).length },
    { range: "41–60",  count: sessions.filter((s) => s.score > 40 && s.score <= 60).length },
    { range: "61–80",  count: sessions.filter((s) => s.score > 60 && s.score <= 80).length },
    { range: "81–100", count: sessions.filter((s) => s.score > 80).length },
  ];

  // Readiness pie
  const pieData = [
    { name: "Strong",     value: stats.strongCount },
    { name: "Average",    value: stats.avgCount    },
    { name: "Needs Work", value: stats.weakCount   },
  ].filter((d) => d.value > 0);

  // Score over time (last 20 sessions)
  const scoreLine = sessions.slice(0, 20).reverse().map((s, i) => ({
    index: i + 1,
    score: s.score,
    name:  s.userName,
  }));

  const strongRate = stats.totalSessions
    ? Math.round((stats.strongCount / stats.totalSessions) * 100) : 0;

  return (
    <div className="space-y-7">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-600 text-white">
              <BarChart3 size={16} />
            </span>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Analytics</h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">Platform-wide performance insights and trends.</p>
        </div>
        <button
          onClick={() => { statsRes.refetch(); sessionsRes.refetch(); }}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── KPI strip ───────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Total Candidates" value={stats.totalUsers}    icon={<Users size={18} />}     gradient="bg-gradient-to-br from-blue-500 to-blue-700"     sub="Registered accounts" />
        <KpiCard label="Total Sessions"   value={stats.totalSessions} icon={<Activity size={18} />}  gradient="bg-gradient-to-br from-violet-500 to-purple-700"  sub="Completed interviews" />
        <KpiCard label="Platform Avg"     value={stats.avgScore ? `${stats.avgScore}/100` : "—"} icon={<TrendingUp size={18} />} gradient="bg-gradient-to-br from-amber-500 to-orange-600" sub="Overall score" />
        <KpiCard label="Strong Rate"      value={`${strongRate}%`}    icon={<Award size={18} />}     gradient="bg-gradient-to-br from-emerald-500 to-green-700"  sub="Scored ≥75" />
      </div>

      {/* ── Charts row 1 ────────────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Sessions per day */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionHeader title="Sessions — Last 7 Days" sub="Daily interview activity" />
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip unit=" sessions" />} />
                <Area type="monotone" dataKey="sessions" stroke="#2563eb" strokeWidth={2.5} fill="url(#aGrad)"
                  dot={{ r: 4, fill: "#2563eb", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#2563eb", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Readiness pie */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionHeader title="Readiness Distribution" sub="Candidate performance breakdown" />
          {pieData.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-slate-400">No session data yet.</div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="h-52 flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={RCOLORS[i % RCOLORS.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e2e8f0", fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-3">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: RCOLORS[i] }} />
                    <div>
                      <p className="text-xs font-semibold text-slate-700">{d.name}</p>
                      <p className="text-xs text-slate-400">{d.value} sessions</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Charts row 2 ────────────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Score distribution */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionHeader title="Score Distribution" sub="How candidates are scoring" />
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={buckets} barSize={36} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="range" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip unit=" candidates" />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {buckets.map((_, i) => (
                    <Cell key={i} fill={
                      i <= 1 ? "#ef4444" : i === 2 ? "#f59e0b" : "#10b981"
                    } />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Score over time */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <SectionHeader title="Score Trend" sub="Last 20 sessions chronologically" />
          {scoreLine.length === 0 ? (
            <div className="flex h-52 items-center justify-center text-sm text-slate-400">No session data yet.</div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoreLine} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#7c3aed" stopOpacity={0.1} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}   />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="index" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltip unit="/100" />} />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: "#7c3aed", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, fill: "#7c3aed", stroke: "#fff", strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* ── Summary stats ───────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Highest Score",  value: sessions.length ? `${Math.max(...sessions.map(s => s.score))}/100` : "—", color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Lowest Score",   value: sessions.length ? `${Math.min(...sessions.map(s => s.score))}/100` : "—", color: "text-red-600",     bg: "bg-red-50"     },
          { label: "Median Score",   value: sessions.length ? `${sessions.map(s => s.score).sort((a,b) => a-b)[Math.floor(sessions.length/2)]}/100` : "—", color: "text-blue-600", bg: "bg-blue-50" },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <span className={`rounded-xl p-3 ${s.bg}`}>
              <Target size={18} className={s.color} />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-400">{s.label}</p>
              <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
