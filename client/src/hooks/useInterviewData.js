import { useCallback, useEffect, useState } from "react";
import { sessionApi } from "../services/api";

export function useInterviewData() {
  const [sessions, setSessions] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await sessionApi.getMySessions();
      setSessions(data.sessions || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load sessions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  // ── Derived stats ──────────────────────────────────────────────────────────
  const completed     = sessions.filter((s) => s.status === "COMPLETED" || s.status === "TERMINATED");
  const totalSessions = completed.length;
  const latestSession = completed[0] || null;

  // Score comes from report.finalScore in new API
  const getScore = (s) => s.report?.finalScore ?? s.score ?? 0;

  const latestScore  = latestSession ? getScore(latestSession) : null;
  const latestStatus = latestSession?.status ?? null;

  const avgScore = totalSessions
    ? Math.round(completed.reduce((a, s) => a + getScore(s), 0) / totalSessions)
    : 0;

  const bestScore = totalSessions
    ? Math.max(...completed.map(getScore))
    : 0;

  // Streak: consecutive days with at least one session
  const streak = (() => {
    if (!totalSessions) return 0;
    const days = new Set(completed.map((s) => new Date(s.createdAt).toDateString()));
    let count = 0;
    const d = new Date();
    while (days.has(d.toDateString())) { count++; d.setDate(d.getDate() - 1); }
    return count;
  })();

  // Skill breakdown from latest session report
  const skillBreakdown = latestSession?.report?.skillBreakdown
    ? Object.entries(latestSession.report.skillBreakdown).map(([k, v]) => ({
        label: k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, " $1"),
        score: v,
      }))
    : [];

  // Score trend (last 7 completed sessions)
  const scoreTrend = completed.slice(0, 7).reverse().map((s, i) => ({
    date:  new Date(s.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
    score: getScore(s),
    index: i,
  }));

  return {
    sessions, loading, error, refetch: fetch,
    totalSessions, latestSession, latestScore, latestStatus,
    avgScore, bestScore, streak, skillBreakdown, scoreTrend,
  };
}
