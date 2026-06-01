import { useNavigate } from "react-router-dom";
import {
  Users, BarChart3, TrendingUp, Award,
  ChevronRight, RefreshCw, Activity,
  CheckCircle2, AlertCircle, MinusCircle,
  ArrowUpRight, Zap
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, AreaChart, Area
} from "recharts";
import { useAdminStats } from "../../hooks/useAdminData";
import { LoadingState, ErrorState } from "../../components/common/DataState";

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-lg">
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <p className="text-sm font-bold text-blue-600">{payload[0].value} sessions</p>
      </div>
    );
  }
  return null;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon, gradient, change }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-100 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
      <div className={`absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${gradient}`} />
      <div className="relative">
        <div className="flex items-start justify-between">
          <div className={`rounded-xl p-2.5 ${gradient} bg-opacity-100`}>
            {icon}
          </div>
          {change !== undefined && (
            <span className="flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-semibold text-green-600">
              <ArrowUpRight size={11} /> {change}%
            </span>
          )}
        </div>
        <p className="mt-4 text-3xl font-black tracking-tight text-slate-900">{value ?? "—"}</p>
        <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
        {sub && <p className="mt-0.5 text-xs text-slate-400">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Quick Nav Card ───────────────────────────────────────────────────────────
function QuickNavCard({ label, desc, path, icon, color }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => navigate(path)}
      className="group flex items-center justify-between rounded-2xl border border-slate-100 bg-white p-5 text-left shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 active:scale-95"
    >
      <div className="flex items-center gap-4">
        <span className={`rounded-xl p-2.5 ${color}`}>{icon}</span>
        <div>
          <p className="font-bold text-slate-900">{label}</p>
          <p className="mt-0.5 text-xs text-slate-400">{desc}</p>
        </div>
      </div>
      <ChevronRight size={16} className="shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useAdminStats();
  const stats = data?.stats;

  if (loading) return <LoadingState message="Loading dashboard…" />;
  if (error)   return <ErrorState message={error} onRetry={refetch} />;

  const readinessData = [
    { label: "Strong",     count: stats.strongCount, color: "#16a34a", bg: "bg-emerald-50", text: "text-emerald-700", bar: "bg-emerald-500" },
    { label: "Average",    count: stats.avgCount,    color: "#d97706", bg: "bg-amber-50",   text: "text-amber-700",  bar: "bg-amber-500"   },
    { label: "Needs Work", count: stats.weakCount,   color: "#dc2626", bg: "bg-red-50",     text: "text-red-700",    bar: "bg-red-500"     },
  ];

  return (
    <div className="space-y-7">

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Zap size={16} />
            </span>
            <h1 className="text-2xl font-black tracking-tight text-slate-900">Dashboard</h1>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Real-time platform overview — users, sessions, and performance.
          </p>
        </div>
        <button
          onClick={refetch}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 active:scale-95"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── Stat cards ──────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Candidates"
          value={stats.totalUsers}
          sub="Registered accounts"
          icon={<Users size={18} className="text-blue-600" />}
          gradient="bg-gradient-to-br from-blue-50 to-indigo-50"
        />
        <StatCard
          label="Total Sessions"
          value={stats.totalSessions}
          sub="Completed interviews"
          icon={<Activity size={18} className="text-violet-600" />}
          gradient="bg-gradient-to-br from-violet-50 to-purple-50"
        />
        <StatCard
          label="Platform Avg Score"
          value={stats.avgScore ? `${stats.avgScore}/100` : "—"}
          sub="Across all sessions"
          icon={<BarChart3 size={18} className="text-amber-600" />}
          gradient="bg-gradient-to-br from-amber-50 to-orange-50"
        />
        <StatCard
          label="Strong Readiness"
          value={stats.strongCount}
          sub="Candidates scored ≥75"
          icon={<Award size={18} className="text-emerald-600" />}
          gradient="bg-gradient-to-br from-emerald-50 to-green-50"
        />
      </div>

      {/* ── Charts row ──────────────────────────────────────────────────── */}
      <div className="grid gap-6 lg:grid-cols-3">

        {/* Sessions trend — 2 cols */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Sessions — Last 7 Days</h2>
              <p className="mt-0.5 text-xs text-slate-400">Daily interview activity trend</p>
            </div>
            <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
              <TrendingUp size={12} /> Live
            </span>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trend} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="sessionGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#2563eb" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="sessions"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fill="url(#sessionGrad)"
                  dot={{ r: 4, fill: "#2563eb", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 6, fill: "#2563eb", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Readiness breakdown — 1 col */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          <h2 className="mb-5 font-bold text-slate-900">Readiness Breakdown</h2>
          <div className="space-y-5">
            {readinessData.map((r) => {
              const total = stats.totalSessions || 1;
              const pct   = Math.round((r.count / total) * 100);
              return (
                <div key={r.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${r.bar}`} />
                      <span className="text-sm font-semibold text-slate-700">{r.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{r.count}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${r.bg} ${r.text}`}>{pct}%</span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${r.bar}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-6 space-y-2 border-t border-slate-100 pt-4">
            {[
              { icon: <CheckCircle2 size={13} />, label: "Strong ≥ 75",     cls: "text-emerald-600" },
              { icon: <MinusCircle  size={13} />, label: "Average 45–74",   cls: "text-amber-600"   },
              { icon: <AlertCircle  size={13} />, label: "Needs Work < 45", cls: "text-red-500"     },
            ].map((l) => (
              <div key={l.label} className={`flex items-center gap-2 text-xs font-medium ${l.cls}`}>
                {l.icon} {l.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Top candidates ──────────────────────────────────────────────── */}
      {stats.topCandidates?.length > 0 && (
        <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="font-bold text-slate-900">Most Active Candidates</h2>
              <p className="mt-0.5 text-xs text-slate-400">Top performers by session count</p>
            </div>
            <button
              onClick={() => navigate("/admin/users")}
              className="flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
            >
              View all <ChevronRight size={12} />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-50 text-left text-xs font-semibold uppercase tracking-widest text-slate-400">
                  <th className="px-6 py-3">#</th>
                  <th className="px-6 py-3">Candidate</th>
                  <th className="px-6 py-3">Sessions</th>
                  <th className="px-6 py-3">Avg Score</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stats.topCandidates.map((c, i) => (
                  <tr key={c.name} className="transition-colors hover:bg-slate-50/60">
                    <td className="px-6 py-3.5">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-black ${
                        i === 0 ? "bg-amber-100 text-amber-700" :
                        i === 1 ? "bg-slate-100 text-slate-600" :
                        i === 2 ? "bg-orange-100 text-orange-700" :
                        "text-slate-400"
                      }`}>{i + 1}</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white shadow-sm">
                          {c.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="font-semibold text-slate-800">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="font-semibold text-slate-700">{c.sessions}</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`text-sm font-bold ${
                        c.avgScore >= 75 ? "text-emerald-600" :
                        c.avgScore >= 45 ? "text-amber-600" :
                        "text-red-500"
                      }`}>{c.avgScore}/100</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        c.avgScore >= 75 ? "bg-emerald-50 text-emerald-700" :
                        c.avgScore >= 45 ? "bg-amber-50 text-amber-700" :
                        "bg-red-50 text-red-600"
                      }`}>
                        {c.avgScore >= 75 ? "Strong" : c.avgScore >= 45 ? "Average" : "Needs Work"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Quick nav ───────────────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <QuickNavCard label="Manage Users"  desc="View, promote, or remove accounts" path="/admin/users"      icon={<Users size={16} className="text-blue-600" />}    color="bg-blue-50"    />
        <QuickNavCard label="All Sessions"  desc="Browse every interview session"    path="/admin/interviews" icon={<Activity size={16} className="text-violet-600" />} color="bg-violet-50"  />
        <QuickNavCard label="Analytics"     desc="Deep-dive performance charts"      path="/admin/analytics"  icon={<BarChart3 size={16} className="text-emerald-600" />} color="bg-emerald-50" />
        <QuickNavCard label="Settings"      desc="Platform configuration"            path="/admin/settings"   icon={<Award size={16} className="text-amber-600" />}    color="bg-amber-50"   />
      </div>

    </div>
  );
}
