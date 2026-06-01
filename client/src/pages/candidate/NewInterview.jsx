import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  FileText, Briefcase, ChevronRight,
  Lightbulb, Clock, Target, Zap, AlertCircle,
  Loader2, Sparkles, CheckCircle2,
  X, RefreshCw, FileUp, PlayCircle, Trash2,
} from "lucide-react";
import { interviewApi, parseApi } from "../../services/api";

// ─── Sample data ──────────────────────────────────────────────────────────────
const SAMPLE_RESUME = `Rohit Sharma
Full Stack Developer

Skills:
HTML, CSS, JavaScript, React, Node.js, Express, MongoDB, SQL, Python, DSA, Git, GitHub, Tailwind CSS

Projects:
- InterviewIQ — AI-powered mock interview platform (React + Node.js + Gemini API)
- E-Commerce App — Full stack MERN application with payment integration
- Portfolio Website — Responsive personal portfolio

Experience:
- Full Stack Intern at TechCorp (6 months) — Built REST APIs and React dashboards
- Open source contributor on GitHub

Education:
B.Tech Computer Science, 2024`;

const SAMPLE_JD = `Full Stack Developer

Required Skills:
React.js, Node.js, JavaScript, MongoDB, REST APIs, Git, problem solving, communication.

Responsibilities:
- Build and maintain full stack web applications
- Design and implement REST APIs
- Integrate third-party services and APIs
- Write clean, scalable, and well-documented code

Nice to have:
TypeScript, Docker, AWS, Agile/Scrum experience`;

const TIPS = [
  { icon: <FileText size={14} />, text: "Upload your resume file or paste text — Gemini will format it automatically." },
  { icon: <Target size={14} />,   text: "Enter your Target Role and click 'Generate from Role' — or paste a real JD and format it." },
  { icon: <Clock size={14} />,    text: "Each question has a backend-controlled timer — answer concisely." },
  { icon: <Zap size={14} />,      text: "AI adapts difficulty based on your score — backend decides everything." },
];

// ─── Accepted file types ──────────────────────────────────────────────────────
const ACCEPTED = ".txt,.pdf,.doc,.docx";

// ─── Component ────────────────────────────────────────────────────────────────
export default function NewInterview() {
  const navigate = useNavigate();

  const resumeFileRef = useRef(null);

  const [resume,      setResume]      = useState("");
  const [jd,          setJd]          = useState("");
  const [targetRole,  setTargetRole]  = useState("");
  const [errors,      setErrors]      = useState({});
  const [loading,     setLoading]     = useState(false);
  const [apiError,    setApiError]    = useState("");
  const [usingSample, setUsingSample] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState(null); // for 409 resume modal

  // Gemini parse states
  const [resumeParsing, setResumeParsing] = useState(false);
  const [jdParsing,     setJdParsing]     = useState(false);
  const [resumeAI,      setResumeAI]      = useState(false); // was AI formatted?
  const [jdAI,          setJdAI]          = useState(false);
  const [resumeFileName, setResumeFileName] = useState("");

  function validate() {
    const e = {};
    if (!resume.trim()) e.resume = "Resume text is required.";
    if (!jd.trim())     e.jd     = "Job description is required.";
    return e;
  }

  // ── Sample data ─────────────────────────────────────────────────────────────
  function handleSample() {
    setResume(SAMPLE_RESUME);
    setJd(SAMPLE_JD);
    setTargetRole("Full Stack Developer");
    setUsingSample(true);
    setResumeAI(false);
    setJdAI(false);
    setErrors({});
    setApiError("");
  }

  // ── Resume file upload → Gemini parse ────────────────────────────────────────
  async function handleResumeFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeFileName(file.name);
    setResumeParsing(true);
    setResumeAI(false);
    setErrors((p) => ({ ...p, resume: "" }));

    try {
      const { data } = await parseApi.parseResumeFile(file);

      if (!data.success) {
        // Backend explicitly said it couldn't extract text
        setErrors((p) => ({
          ...p,
          resume: data.message || "Could not extract readable text from this PDF. Please paste your resume text manually below.",
        }));
        setResume("");
        return;
      }

      setResume(data.resumeText || "");
      setResumeAI(data.aiFormatted || false);
    } catch (err) {
      // Fallback: try reading as plain text in browser
      try {
        const text = await file.text();
        // Check if it's readable (not binary)
        const readable = text.replace(/[^\x20-\x7E\n\r\t]/g, "").trim();
        if (readable.length > 50) {
          setResume(readable);
        } else {
          setErrors((p) => ({
            ...p,
            resume: "Could not read this file. Please paste your resume text manually.",
          }));
        }
      } catch {
        setErrors((p) => ({ ...p, resume: "Failed to read file. Please paste your resume manually." }));
      }
    } finally {
      setResumeParsing(false);
      if (resumeFileRef.current) resumeFileRef.current.value = "";
    }
  }

  // ── Gemini format pasted resume text ─────────────────────────────────────────
  async function handleFormatResume() {
    if (!resume.trim()) return;
    setResumeParsing(true);
    setResumeAI(false);
    try {
      const { data } = await parseApi.parseResume(resume);
      setResume(data.resumeText || resume);
      setResumeAI(data.aiFormatted || false);
    } catch {
      // Keep original text
    } finally {
      setResumeParsing(false);
    }
  }

  // ── Gemini format pasted JD text ──────────────────────────────────────────────
  async function handleFormatJD() {
    if (!jd.trim()) return;
    setJdParsing(true);
    setJdAI(false);
    try {
      const { data } = await parseApi.parseJD(jd);
      setJd(data.jdText || jd);
      setJdAI(data.aiFormatted || false);
    } catch {
      // Keep original text
    } finally {
      setJdParsing(false);
    }
  }

  // ── Generate JD from target role ──────────────────────────────────────────────
  async function handleGenerateJD() {
    const role = targetRole.trim();
    if (!role) {
      setErrors((p) => ({ ...p, jd: "Enter a Target Role above before generating a JD." }));
      return;
    }
    setJdParsing(true);
    setJdAI(false);
    setErrors((p) => ({ ...p, jd: "" }));
    try {
      const { data } = await parseApi.generateJD(role);
      if (data.success) {
        setJd(data.jdText || "");
        setJdAI(true);
      } else {
        setErrors((p) => ({ ...p, jd: data.message || "AI unavailable — please paste the JD manually." }));
      }
    } catch {
      setErrors((p) => ({ ...p, jd: "Failed to generate JD. Please paste it manually." }));
    } finally {
      setJdParsing(false);
    }
  }

  // ── Start interview ───────────────────────────────────────────────────────────
  async function startSession(resumeText, jdText, role) {
    setLoading(true);
    setApiError("");
    let navigated = false;
    try {
      const { data } = await interviewApi.start({
        resume:         resumeText,
        jobDescription: jdText,
        targetRole:     role.trim() || "Software Engineer",
      });

      sessionStorage.removeItem("activeSession"); // clear any stale data first
      sessionStorage.setItem("activeSession", JSON.stringify({
        sessionId: data.sessionId,
        question:  data.question,
        session:   data.session,
      }));

      navigated = true;
      navigate("/candidate/interview/live", { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const msg    = err.response?.data?.message || "Failed to start interview. Is the server running?";
      if (status === 409) {
        const sid = err.response?.data?.sessionId;
        if (sid) {
          setActiveSessionId(sid);
          return; // loading cleared in finally
        }
      }
      setApiError(msg);
    } finally {
      if (!navigated) setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fieldErrors = validate();
    if (Object.keys(fieldErrors).length) { setErrors(fieldErrors); return; }
    await startSession(resume, jd, targetRole);
  }

  function handleResumeSession() {
    navigate("/candidate/interview/live", { state: { sessionId: activeSessionId } });
  }

  async function handleStartFresh() {
    setLoading(true);
    setApiError("");
    try {
      await interviewApi.endInterview(activeSessionId);
    } catch (err) {
      if (!err.response) {
        setApiError("Cannot reach the server. Make sure the backend is running on port 5000.");
        setLoading(false);
        return;
      }
      // Non-network error (e.g. 404 session already gone) — still proceed
    }
    setActiveSessionId(null);
    await startSession(resume, jd, targetRole);
  }

  const wordCount = (s) => s.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6">

      {/* ── Active Session Modal ─────────────────────────────────────── */}
      {activeSessionId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl">
            {/* Header */}
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100">
                <AlertCircle size={20} className="text-amber-600" />
              </div>
              <div>
                <h3 className="font-black text-slate-900">Active Session Found</h3>
                <p className="text-xs text-slate-500">You have an interview already in progress</p>
              </div>
            </div>

            <p className="mb-5 text-sm text-slate-600 leading-relaxed">
              Resume your existing session to continue where you left off, or discard it and start a
              fresh interview with your new resume and JD.
            </p>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleResumeSession}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
              >
                <PlayCircle size={16} /> Resume Interview
              </button>
              <button
                type="button"
                onClick={handleStartFresh}
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
              >
                {loading
                  ? <><Loader2 size={14} className="animate-spin" /> Ending session…</>
                  : <><Trash2 size={14} /> Discard &amp; Start Fresh</>
                }
              </button>
              <button
                type="button"
                onClick={() => setActiveSessionId(null)}
                disabled={loading}
                className="text-xs text-slate-400 hover:text-slate-600 transition disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div>
        <h1 className="text-2xl font-black tracking-tight text-slate-900">New Interview</h1>
        <p className="mt-1 text-sm text-slate-500">
          Upload or paste your resume — Gemini will auto-format it. Then add the JD and start.
        </p>
      </div>

      {/* ── Tips ────────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-4">
        <div className="mb-2.5 flex items-center gap-2">
          <Lightbulb size={15} className="text-blue-600" />
          <p className="text-sm font-bold text-blue-800">Before you start</p>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {TIPS.map((t, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-blue-700">
              <span className="mt-0.5 shrink-0 text-blue-500">{t.icon}</span>
              {t.text}
            </div>
          ))}
        </div>
      </div>

      {/* ── Form ────────────────────────────────────────────────────────── */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

        {/* Sample shortcut */}
        <div className="mb-5 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <AlertCircle size={14} className="text-slate-400" />
            Don&apos;t have a resume ready?
          </div>
          <button
            type="button"
            onClick={handleSample}
            className="rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            Use Sample Data
          </button>
        </div>

        {usingSample && (
          <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700">
            ✓ Sample data loaded. Edit or start directly.
          </div>
        )}

        {apiError && (
          <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-6">

          {/* Target role */}
          <div>
            <label className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Briefcase size={14} className="text-slate-400" /> Target Role
            </label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Full Stack Developer, Frontend Engineer…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* ── Resume section ─────────────────────────────────────────── */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <FileText size={14} className="text-slate-400" /> Resume
              </label>
              <span className="text-xs text-slate-400">{wordCount(resume)} words</span>
            </div>

            {/* Upload + Format buttons */}
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {/* File upload */}
              <input
                ref={resumeFileRef}
                type="file"
                accept={ACCEPTED}
                onChange={handleResumeFile}
                className="hidden"
                id="resume-file-input"
              />
              <label
                htmlFor="resume-file-input"
                className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                  resumeParsing
                    ? "border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed"
                    : "border-violet-200 bg-violet-50 text-violet-700 hover:bg-violet-100"
                }`}
              >
                {resumeParsing ? (
                  <><Loader2 size={13} className="animate-spin" /> Parsing…</>
                ) : (
                  <><FileUp size={13} /> Upload Resume</>
                )}
              </label>

              {/* AI format pasted text */}
              {resume.trim() && !resumeParsing && (
                <button
                  type="button"
                  onClick={handleFormatResume}
                  className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                >
                  <Sparkles size={13} /> Format with AI
                </button>
              )}

              {/* File name */}
              {resumeFileName && !resumeParsing && (
                <span className="flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                  <FileText size={12} /> {resumeFileName}
                  <button
                    type="button"
                    onClick={() => { setResumeFileName(""); setResume(""); setResumeAI(false); }}
                    className="ml-1 text-slate-400 hover:text-slate-600"
                  >
                    <X size={11} />
                  </button>
                </span>
              )}

              {/* AI formatted badge */}
              {resumeAI && (
                <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={11} /> AI Formatted
                </span>
              )}
            </div>

            <p className="mb-2 text-xs text-slate-400">
              Supported: .txt, .pdf, .doc, .docx — or paste directly below
            </p>

            <textarea
              value={resume}
              onChange={(e) => { setResume(e.target.value); setResumeAI(false); setErrors((p) => ({ ...p, resume: "" })); }}
              disabled={resumeParsing}
              rows={9}
              placeholder="Paste your resume here — or upload a file above and Gemini will format it automatically…"
              className={`w-full rounded-xl border px-4 py-3 text-sm leading-6 outline-none transition focus:ring-2 focus:ring-blue-100 disabled:opacity-60 ${
                errors.resume
                  ? "border-red-400 bg-red-50"
                  : resumeAI
                    ? "border-emerald-300 bg-emerald-50/30 focus:border-emerald-400"
                    : "border-slate-200 bg-slate-50 focus:border-blue-400 focus:bg-white"
              }`}
            />
            {errors.resume && <p className="mt-1 text-xs font-medium text-red-600">{errors.resume}</p>}
          </div>

          {/* ── JD section ─────────────────────────────────────────────── */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Briefcase size={14} className="text-slate-400" /> Job Description
              </label>
              <span className="text-xs text-slate-400">{wordCount(jd)} words</span>
            </div>

            {/* Format JD button */}
            <div className="mb-2 flex items-center gap-2">
              {/* Generate from role — shown when JD is empty */}
              {!jd.trim() && !jdParsing && (
                <button
                  type="button"
                  onClick={handleGenerateJD}
                  disabled={!targetRole.trim()}
                  title={!targetRole.trim() ? "Enter a Target Role first" : `Generate JD for "${targetRole}"`}
                  className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Sparkles size={13} /> Generate from Role
                </button>
              )}

              {/* Format pasted JD */}
              {jd.trim() && !jdParsing && (
                <>
                  <button
                    type="button"
                    onClick={handleFormatJD}
                    className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Sparkles size={13} /> Format with AI
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateJD}
                    disabled={!targetRole.trim()}
                    title={!targetRole.trim() ? "Enter a Target Role first" : `Regenerate JD for "${targetRole}"`}
                    className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw size={13} /> Regenerate
                  </button>
                </>
              )}

              {jdParsing && (
                <span className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Loader2 size={13} className="animate-spin text-blue-500" /> Generating JD…
                </span>
              )}
              {jdAI && (
                <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={11} /> AI Generated
                </span>
              )}
            </div>

            <textarea
              value={jd}
              onChange={(e) => { setJd(e.target.value); setJdAI(false); setErrors((p) => ({ ...p, jd: "" })); }}
              disabled={jdParsing}
              rows={9}
              placeholder="Enter a Target Role above and click 'Generate from Role' — or paste the job description here and click 'Format with AI'."
              className={`w-full rounded-xl border px-4 py-3 text-sm leading-6 outline-none transition focus:ring-2 focus:ring-blue-100 disabled:opacity-60 ${
                errors.jd
                  ? "border-red-400 bg-red-50"
                  : jdAI
                    ? "border-emerald-300 bg-emerald-50/30 focus:border-emerald-400"
                    : "border-slate-200 bg-slate-50 focus:border-blue-400 focus:bg-white"
              }`}
            />
            {errors.jd && <p className="mt-1 text-xs font-medium text-red-600">{errors.jd}</p>}
          </div>

          {/* ── Submit ─────────────────────────────────────────────────── */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-400">
              Backend generates all questions — timer and scores are server-controlled.
            </p>
            <button
              type="submit"
              disabled={loading || resumeParsing || jdParsing}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 disabled:opacity-70"
            >
              {loading ? (
                <><Loader2 size={15} className="animate-spin" /> Starting…</>
              ) : (
                <>Start Interview <ChevronRight size={15} /></>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
