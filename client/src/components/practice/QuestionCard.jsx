import { useState } from "react";
import { Lightbulb, ChevronRight, Eye, RotateCcw, Send } from "lucide-react";

const DIFF_STYLE = {
  Easy:   "bg-emerald-50 text-emerald-700 border-emerald-100",
  Medium: "bg-amber-50 text-amber-700 border-amber-100",
  Hard:   "bg-red-50 text-red-700 border-red-100",
};

export default function QuestionCard({
  question,
  topic,
  difficulty,
  hint,
  sampleAnswer,
  onSubmit,
  onNext,
  showFeedback,
}) {
  const [answer,         setAnswer]         = useState("");
  const [showHint,       setShowHint]       = useState(false);
  const [showSample,     setShowSample]     = useState(false);
  const [submitted,      setSubmitted]      = useState(false);

  function handleSubmit() {
    if (!answer.trim()) return;
    setSubmitted(true);
    onSubmit(answer);
  }

  function handleNext() {
    setAnswer("");
    setShowHint(false);
    setShowSample(false);
    setSubmitted(false);
    onNext();
  }

  return (
    <div className="rounded-2xl border border-slate-100 bg-white shadow-sm">
      {/* Question header */}
      <div className="border-b border-slate-100 p-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${DIFF_STYLE[difficulty]}`}>
            {difficulty}
          </span>
          <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
            {topic}
          </span>
          <span className="ml-auto text-xs text-slate-400">Practice Mode — no strict evaluation</span>
        </div>
        <h3 className="text-base font-bold leading-relaxed text-slate-900">{question}</h3>
      </div>

      {/* Hint box */}
      {showHint && (
        <div className="mx-5 mt-4 flex items-start gap-2.5 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3">
          <Lightbulb size={15} className="mt-0.5 shrink-0 text-amber-500" />
          <div>
            <p className="text-xs font-bold text-amber-700">Hint</p>
            <p className="mt-0.5 text-sm text-amber-800">{hint}</p>
          </div>
        </div>
      )}

      {/* Answer area */}
      <div className="p-5">
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={submitted}
          rows={6}
          placeholder="Write your answer here… Take your time, this is practice mode."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
        />
        <p className="mt-1 text-right text-xs text-slate-400">
          {answer.trim().split(/\s+/).filter(Boolean).length} words
        </p>
      </div>

      {/* Sample answer */}
      {showSample && (
        <div className="mx-5 mb-4 rounded-xl border border-violet-100 bg-violet-50 p-4">
          <p className="mb-2 text-xs font-bold text-violet-700">Sample Answer</p>
          <div className="space-y-2 text-sm text-slate-700">
            {sampleAnswer.map((line, i) => (
              <p key={i} className="leading-5">{line}</p>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 p-5">
        <button
          onClick={() => setShowHint((v) => !v)}
          className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
        >
          <Lightbulb size={14} /> {showHint ? "Hide Hint" : "Get Hint"}
        </button>

        <button
          onClick={() => setShowSample((v) => !v)}
          className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3.5 py-2 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
        >
          <Eye size={14} /> {showSample ? "Hide Answer" : "Show Sample Answer"}
        </button>

        <div className="ml-auto flex items-center gap-2">
          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={!answer.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
            >
              <Send size={13} /> Submit Practice Answer
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700 active:scale-95"
            >
              <ChevronRight size={14} /> Next Question
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
