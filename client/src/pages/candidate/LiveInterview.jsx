import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Clock, Brain, TrendingUp, CheckCircle2,
  AlertCircle, Loader2, ChevronRight, Zap,
  BarChart3, MessageSquare, EyeOff, LogOut
} from "lucide-react";
import { interviewApi } from "../../services/api";

// ─── Score color helpers ──────────────────────────────────────────────────────
const scoreColor  = (s) => s >= 75 ? "text-emerald-600" : s >= 45 ? "text-amber-600" : "text-red-500";
const scoreBg     = (s) => s >= 75 ? "bg-emerald-50 border-emerald-100" : s >= 45 ? "bg-amber-50 border-amber-100" : "bg-red-50 border-red-100";
const diffColor   = (d) => d === "Hard" ? "bg-red-100 text-red-700" : d === "Medium" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700";
const moodEmoji   = (m) => m === "Impressed" ? "😊" : m === "Strict" ? "😤" : "😐";

// ─── Circular timer ───────────────────────────────────────────────────────────
function CircularTimer({ remaining, total }) {
  const r    = 28;
  const circ = 2 * Math.PI * r;
  const pct  = Math.max(0, remaining / total);
  const offset = circ - pct * circ;
  const color  = remaining <= 10 ? "#ef4444" : remaining <= 30 ? "#f59e0b" : "#2563eb";

  return (
    <div className="relative flex h-20 w-20 items-center justify-center">
      <svg className="-rotate-90" width="80" height="80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="#f1f5f9" strokeWidth="5" />
        <circle
          cx="40" cy="40" r={r} fill="none"
          stroke={color} strokeWidth="5"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s linear, stroke 0.3s" }}
        />
      </svg>
      <span className="absolute text-sm font-black" style={{ color }}>
        {remaining}s
      </span>
    </div>
  );
}

// ─── Tab-switch warning modal ─────────────────────────────────────────────────
function TabWarningModal({ countdown, onStay, onLeave }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-md rounded-2xl border border-red-100 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
            <EyeOff size={20} className="text-red-600" />
          </div>
          <div>
            <h3 className="font-black text-slate-900">Tab Switch Detected!</h3>
            <p className="text-xs text-slate-500">You left the interview tab</p>
          </div>
        </div>

        <p className="mb-2 text-sm text-slate-700">
          Switching tabs during an interview is not allowed. Your current answer will be
          <strong className="text-red-600"> auto-submitted</strong> if you don&apos;t return.
        </p>

        <div className="mb-5 flex items-center justify-center rounded-xl bg-red-50 py-3">
          <span className="text-3xl font-black text-red-600">{countdown}s</span>
          <span className="ml-2 text-sm text-red-500">until auto-submit</span>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onStay}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            ✓ I&apos;m Back — Continue
          </button>
          <button
            onClick={onLeave}
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            Submit &amp; Exit
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Navigation-away warning modal ───────────────────────────────────────────
function NavWarningModal({ onStay, onLeave, submitting }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-md rounded-2xl border border-amber-100 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100">
            <LogOut size={20} className="text-amber-600" />
          </div>
          <div>
            <h3 className="font-black text-slate-900">Leave Interview?</h3>
            <p className="text-xs text-slate-500">Your session is still active</p>
          </div>
        </div>

        <p className="mb-5 text-sm text-slate-700">
          Navigating away will <strong className="text-red-600">auto-submit your current answer</strong> and
          end the interview. Your progress so far will be saved and a scorecard will be generated.
        </p>

        <div className="flex gap-3">
          <button
            onClick={onStay}
            className="flex-1 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            ✓ Stay in Interview
          </button>
          <button
            onClick={onLeave}
            disabled={submitting}
            className="flex-1 rounded-xl border border-red-200 bg-red-50 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
          >
            {submitting ? "Submitting…" : "Submit & Leave"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function LiveInterview() {
  const navigate  = useNavigate();
  const location  = useLocation();

  const [sessionId,    setSessionId]    = useState(null);
  const [question,     setQuestion]     = useState(null);
  const [sessionMeta,  setSessionMeta]  = useState(null);
  const [answer,       setAnswer]       = useState("");
  const [lastFeedback, setLastFeedback] = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [submitting,   setSubmitting]   = useState(false);
  const [error,        setError]        = useState("");
  const [remaining,    setRemaining]    = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [avgScore,     setAvgScore]     = useState(0);
  const [mood,         setMood]         = useState("Neutral");

  const timerRef       = useRef(null);
  const submittedRef   = useRef(false);
  const isFinishingRef = useRef(false); // true when app itself navigates to scorecard/history

  // ── Tab-switch warning state ───────────────────────────────────────────────
  const [showTabWarning,  setShowTabWarning]  = useState(false);
  const [tabCountdown,    setTabCountdown]    = useState(10);
  const tabCountdownRef   = useRef(null);
  const tabWarningActive  = useRef(false);

  // ── Navigation-away warning state ─────────────────────────────────────────
  const [showNavWarning,  setShowNavWarning]  = useState(false);
  const [pendingPath,     setPendingPath]     = useState(null);
  const navGuardActive    = useRef(false);

  // ── Intercept in-app navigation (navbar links + back button) ──────────────
  // Strategy: patch history.pushState to catch React Router link clicks,
  // and listen to popstate for the browser back button.
  // When either fires during an active session, cancel the navigation,
  // store the intended destination, and show the warning modal instead.
  useEffect(() => {
    if (loading || !sessionId) return;

    // Push a sentinel entry so the back button has somewhere to "go back" to
    // without actually leaving — we'll intercept it via popstate.
    window.history.pushState({ interviewGuard: true }, "");

    // Intercept back button
    function onPopState(e) {
      if (isFinishingRef.current) return;
      // Re-push the sentinel so the user stays on the same URL
      window.history.pushState({ interviewGuard: true }, "");
      navGuardActive.current = true;
      setPendingPath("__back__");
      setShowNavWarning(true);
    }

    // Patch pushState to intercept React Router <Link> / navigate() calls
    const originalPushState = window.history.pushState.bind(window.history);
    window.history.pushState = function (state, title, url) {
      // Allow our own sentinel pushes and finishing navigations
      if (state?.interviewGuard || isFinishingRef.current) {
        return originalPushState(state, title, url);
      }
      // Block and show modal
      navGuardActive.current = true;
      setPendingPath(url ?? null);
      setShowNavWarning(true);
      // Don't call originalPushState — navigation is cancelled
    };

    window.addEventListener("popstate", onPopState);

    return () => {
      // Restore original pushState on unmount
      window.history.pushState = originalPushState;
      window.removeEventListener("popstate", onPopState);
    };
  }, [loading, sessionId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Load session on mount ──────────────────────────────────────────────────
  useEffect(() => {
    let mounted = true; // guard against React strict mode double-invocation

    async function init() {
      try {
        // Case 1: resume existing session (from 409 conflict)
        const stateSessionId = location.state?.sessionId;
        if (stateSessionId) {
          // Clear the location state so a refresh doesn't re-use the same ID
          window.history.replaceState({}, "");
          try {
            const { data } = await interviewApi.getCurrentQuestion(stateSessionId);
            if (!mounted) return;
            setSessionId(stateSessionId);
            setQuestion(data.question);
            setSessionMeta(data.session);
            setRemaining(data.question.remainingTime);
            setAnsweredCount(data.session.answeredCount || 0);
            setAvgScore(data.session.averageScore || 0);
          } catch (err) {
            if (!mounted) return;
            const status = err.response?.data?.status;
            // Session is done or broken — check sessionStorage for a fresh session first
            const stored = sessionStorage.getItem("activeSession");
            if (stored) {
              try {
                const parsed = JSON.parse(stored);
                sessionStorage.removeItem("activeSession");
                const { sessionId: sid, question: q, session: s } = parsed;
                setSessionId(sid);
                setQuestion(q);
                setSessionMeta(s);
                setRemaining(q.remainingTime ?? q.maxAllowedTime);
                setAnsweredCount(0);
                setAvgScore(0);
                setLoading(false);
                return;
              } catch { /* fall through */ }
            }
            if (["COMPLETED", "TERMINATED", "EXPIRED"].includes(status)) {
              navigate("/candidate/history", { replace: true });
              return;
            }
            navigate("/candidate/interview/new", { replace: true });
            return;
          }
          if (mounted) setLoading(false);
          return;
        }

        // Case 2: fresh session from sessionStorage
        const stored = sessionStorage.getItem("activeSession");
        if (!stored) { navigate("/candidate/interview/new", { replace: true }); return; }

        let parsed;
        try { parsed = JSON.parse(stored); }
        catch { navigate("/candidate/interview/new", { replace: true }); return; }

        // Only remove AFTER we've successfully parsed and are about to use it
        sessionStorage.removeItem("activeSession");

        const { sessionId: sid, question: q, session: s } = parsed;

        if (!mounted) return;
        setSessionId(sid);
        setQuestion(q);
        setSessionMeta(s);
        setRemaining(q.remainingTime ?? q.maxAllowedTime);
        setAnsweredCount(0);
        setAvgScore(0);
      } catch (err) {
        if (!mounted) return;
        setError(err.response?.data?.message || "Failed to load interview. Please try again.");
      } finally {
        if (mounted) setLoading(false);
      }
    }
    init();

    return () => { mounted = false; };
  }, [navigate, location.state]);

  // ── Submit answer ──────────────────────────────────────────────────────────
  const handleSubmit = useCallback(async (isTimeUp = false) => {
    if (!sessionId || submitting || submittedRef.current) return;
    submittedRef.current = true;
    clearInterval(timerRef.current);
    setSubmitting(true);
    setError("");

    try {
      // Frontend sends ONLY the answer text — backend calculates score
      const { data } = await interviewApi.submitAnswer(
        sessionId,
        isTimeUp && !answer.trim() ? "" : answer
      );

      if (data.finished) {
        // Store minimal data for scorecard display
        sessionStorage.setItem("scorecardData", JSON.stringify({
          sessionId,
          report:     data.report,
          evaluation: data.evaluation,
          status:     data.status,
        }));
        isFinishingRef.current = true;
        navigate("/candidate/scorecard");
        return;
      }

      // Next question
      const nq = data.nextQuestion;
      setQuestion(nq);
      setAnswer("");
      setLastFeedback(data.evaluation);
      setRemaining(nq.remainingTime ?? nq.maxAllowedTime);
      setAnsweredCount(data.session.answeredCount);
      setAvgScore(data.session.averageScore);
      setMood(data.session.mood || "Neutral");
      submittedRef.current = false;
    } catch (err) {
      submittedRef.current = false;
      const msg = err.response?.data?.message || "Submission failed. Please try again.";
      setError(msg);
      // If session expired/terminated, redirect to scorecard
      if (["EXPIRED", "TERMINATED", "COMPLETED"].includes(err.response?.data?.status)) {
        isFinishingRef.current = true;
        navigate("/candidate/history");
      }
    } finally {
      setSubmitting(false);
    }
  }, [sessionId, answer, submitting, navigate]);

  // ── Countdown timer (display only — backend validates actual time) ─────────
  useEffect(() => {
    if (!question || submitting) return;
    clearInterval(timerRef.current);

    timerRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          if (!submittedRef.current) handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [question?.index, submitting, handleSubmit]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Tab-switch detection ───────────────────────────────────────────────────
  useEffect(() => {
    if (!question || loading) return;

    function handleVisibilityChange() {
      if (document.hidden && !submittedRef.current && !tabWarningActive.current) {
        tabWarningActive.current = true;
        setTabCountdown(10);
        setShowTabWarning(true);

        tabCountdownRef.current = setInterval(() => {
          setTabCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(tabCountdownRef.current);
              setShowTabWarning(false);
              tabWarningActive.current = false;
              handleSubmit(true);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearInterval(tabCountdownRef.current);
    };
  }, [question, loading, handleSubmit]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleStayInTab() {
    clearInterval(tabCountdownRef.current);
    tabWarningActive.current = false;
    setShowTabWarning(false);
  }

  function handleLeaveTab() {
    clearInterval(tabCountdownRef.current);
    tabWarningActive.current = false;
    setShowTabWarning(false);
    handleSubmit(true);
  }

  // ── Navigation blocker handlers ────────────────────────────────────────────
  function handleNavStay() {
    navGuardActive.current = false;
    setShowNavWarning(false);
    setPendingPath(null);
  }

  async function handleNavLeave() {
    navGuardActive.current = false;
    setShowNavWarning(false);
    const dest = pendingPath;
    setPendingPath(null);
    // Submit current answer first
    if (!submittedRef.current) {
      isFinishingRef.current = true; // allow the navigate inside handleSubmit
      await handleSubmit(true);
    }
    // If handleSubmit already navigated (finished interview), we're done.
    // Otherwise navigate to where the user wanted to go.
    if (dest && dest !== "__back__") {
      navigate(dest);
    } else {
      navigate(-1);
    }
  }

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="rounded-2xl bg-blue-50 p-5">
          <Brain size={32} className="animate-pulse text-blue-600" />
        </div>
        <p className="text-sm font-semibold text-slate-600">AI is preparing your interview…</p>
        <p className="text-xs text-slate-400">Analyzing resume and job description</p>
      </div>
    );
  }

  if (error && !question) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="rounded-2xl bg-red-50 p-5">
          <AlertCircle size={32} className="text-red-500" />
        </div>
        <p className="text-sm font-semibold text-slate-700">{error}</p>
        <button
          onClick={() => navigate("/candidate/interview/new")}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Start New Interview
        </button>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="rounded-2xl bg-amber-50 p-5">
          <AlertCircle size={32} className="text-amber-500" />
        </div>
        <p className="text-sm font-semibold text-slate-700">No active interview session found.</p>
        <p className="text-xs text-slate-400">Please start a new interview from the setup page.</p>
        <button
          onClick={() => navigate("/candidate/interview/new")}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Start New Interview
        </button>
      </div>
    );
  }

  const totalQ = question.totalQuestions || 6;

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Tab-switch warning modal */}
      {showTabWarning && (
        <TabWarningModal
          countdown={tabCountdown}
          onStay={handleStayInTab}
          onLeave={handleLeaveTab}
        />
      )}

      {/* Navigation-away warning modal */}
      {showNavWarning && (
        <NavWarningModal
          onStay={handleNavStay}
          onLeave={handleNavLeave}
          submitting={submitting}
        />
      )}

      {/* ── Main question panel ──────────────────────────────────────────── */}
      <div className="lg:col-span-2 space-y-4">

        {/* Progress bar */}
        <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Question {answeredCount + 1} of {totalQ}</span>
            <span>{Math.round(((answeredCount) / totalQ) * 100)}% complete</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${(answeredCount / totalQ) * 100}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
          {/* Meta badges */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${diffColor(question.difficulty)}`}>
              {question.difficulty}
            </span>
            <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700">
              {question.type}
            </span>
            {question.skill && (
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                {question.skill}
              </span>
            )}
            <span className="ml-auto flex items-center gap-1 text-xs text-slate-400">
              <Clock size={11} /> {question.maxAllowedTime}s allowed
            </span>
          </div>

          {/* Question text */}
          <h2 className="text-lg font-bold leading-relaxed text-slate-900">
            {question.text}
          </h2>

          {/* Hint */}
          {question.hint && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-blue-50 px-3 py-2.5 text-xs text-blue-700">
              <Zap size={13} className="mt-0.5 shrink-0 text-blue-500" />
              <span><strong>Hint:</strong> {question.hint}</span>
            </div>
          )}

          {/* Timer */}
          <div className="my-5 flex items-center justify-center">
            <CircularTimer remaining={remaining} total={question.maxAllowedTime} />
          </div>

          {/* Answer textarea */}
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={submitting}
            rows={8}
            placeholder="Type your answer here… Be specific, use examples, and structure your response clearly."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
          />

          {error && (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-sm text-red-700">
              <AlertCircle size={14} /> {error}
            </div>
          )}

          {/* Submit */}
          <div className="mt-4 flex items-center justify-between">
            <p className="text-xs text-slate-400">
              {answer.trim().split(/\s+/).filter(Boolean).length} words
            </p>
            <button
              onClick={() => handleSubmit(false)}
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 disabled:opacity-70"
            >
              {submitting ? (
                <><Loader2 size={14} className="animate-spin" /> Evaluating…</>
              ) : (
                <>Submit Answer <ChevronRight size={14} /></>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Side panel ───────────────────────────────────────────────────── */}
      <div className="space-y-4">

        {/* Session stats */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Brain size={15} className="text-blue-600" />
            <h3 className="font-bold text-slate-900">Session Stats</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Answered</span>
              <span className="font-bold text-slate-900">{answeredCount}/{totalQ}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Avg Score</span>
              <span className={`font-bold ${scoreColor(avgScore)}`}>{avgScore}/100</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">AI Mood</span>
              <span className="font-semibold text-slate-700">{moodEmoji(mood)} {mood}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Difficulty</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${diffColor(question.difficulty)}`}>
                {question.difficulty}
              </span>
            </div>
          </div>
        </div>

        {/* Last feedback */}
        {lastFeedback && (
          <div className={`rounded-2xl border p-5 shadow-sm ${scoreBg(lastFeedback.score)}`}>
            <div className="mb-3 flex items-center gap-2">
              <MessageSquare size={15} className="text-slate-600" />
              <h3 className="font-bold text-slate-900">Last Answer</h3>
            </div>
            <div className="mb-3 flex items-center gap-2">
              <span className={`text-3xl font-black ${scoreColor(lastFeedback.score)}`}>
                {lastFeedback.score}
              </span>
              <span className="text-sm text-slate-400">/100</span>
            </div>
            <p className="text-xs leading-5 text-slate-600">{lastFeedback.feedback}</p>

            {/* Parameter mini bars */}
            {lastFeedback.parameterScores && (
              <div className="mt-3 space-y-1.5">
                {Object.entries(lastFeedback.parameterScores).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-2">
                    <span className="w-20 text-xs capitalize text-slate-500 truncate">{k}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-white/60">
                      <div
                        className={`h-full rounded-full ${v >= 75 ? "bg-emerald-500" : v >= 45 ? "bg-amber-500" : "bg-red-500"}`}
                        style={{ width: `${v}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-700 w-7 text-right">{v}%</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tips */}
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <BarChart3 size={15} className="text-violet-600" />
            <h3 className="font-bold text-slate-900">Tips</h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-500">
            <li className="flex items-start gap-1.5"><CheckCircle2 size={11} className="mt-0.5 shrink-0 text-emerald-500" /> Use STAR method for behavioral questions</li>
            <li className="flex items-start gap-1.5"><CheckCircle2 size={11} className="mt-0.5 shrink-0 text-emerald-500" /> Define → Example → Conclusion for technical</li>
            <li className="flex items-start gap-1.5"><CheckCircle2 size={11} className="mt-0.5 shrink-0 text-emerald-500" /> Mention specific projects and outcomes</li>
            <li className="flex items-start gap-1.5"><CheckCircle2 size={11} className="mt-0.5 shrink-0 text-emerald-500" /> Answer within the time limit for full score</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
