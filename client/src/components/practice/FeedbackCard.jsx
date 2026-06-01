import { CheckCircle2, TrendingUp } from "lucide-react";

const CRITERIA = [
  { key: "conceptUnderstanding", label: "Concept Understanding", max: 10 },
  { key: "answerStructure",      label: "Answer Structure",      max: 10 },
  { key: "keywordUsage",         label: "Keyword Usage",         max: 10 },
  { key: "confidenceLevel",      label: "Confidence Level",      max: 10 },
];

function scoreColor(s, max) {
  const pct = (s / max) * 100;
  return pct >= 75 ? "text-emerald-600" : pct >= 50 ? "text-amber-600" : "text-red-500";
}

function barColor(s, max) {
  const pct = (s / max) * 100;
  return pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500";
}

export default function FeedbackCard({ scores, suggestion, overallComment, aiGenerated }) {
  const total = CRITERIA.reduce((sum, c) => sum + (scores[c.key] || 0), 0);
  const maxTotal = CRITERIA.reduce((sum, c) => sum + c.max, 0);

  return (
    <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-indigo-50 p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 size={16} className="text-blue-600" />
          <h3 className="font-bold text-slate-900">Practice Feedback</h3>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 shadow-sm">
          <span className="text-lg font-black text-blue-600">{total}</span>
          <span className="text-sm text-slate-400">/{maxTotal}</span>
        </div>
      </div>

      {/* Score bars */}
      <div className="space-y-3">
        {CRITERIA.map(({ key, label, max }) => {
          const val = scores[key] || 0;
          const pct = (val / max) * 100;
          return (
            <div key={key}>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">{label}</span>
                <span className={`font-bold ${scoreColor(val, max)}`}>{val}/{max}</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/70">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${barColor(val, max)}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Suggestion */}
      {suggestion && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-white/70 px-4 py-3">
          <TrendingUp size={14} className="mt-0.5 shrink-0 text-blue-500" />
          <p className="text-sm text-slate-700">{suggestion}</p>
        </div>
      )}

      {/* Overall comment */}
      {overallComment && (
        <p className="mt-3 text-center text-sm font-semibold text-blue-700">{overallComment}</p>
      )}

      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-slate-400">Practice mode — keep going! 🚀</p>
        {aiGenerated && (
          <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-semibold text-violet-600">
            AI Evaluated
          </span>
        )}
      </div>
    </div>
  );
}
