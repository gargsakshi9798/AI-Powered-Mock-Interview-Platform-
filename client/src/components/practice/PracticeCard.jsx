import { ChevronRight } from "lucide-react";

const DIFF_STYLE = {
  Easy:   "bg-emerald-50 text-emerald-700 border-emerald-100",
  Medium: "bg-amber-50 text-amber-700 border-amber-100",
  Hard:   "bg-red-50 text-red-700 border-red-100",
};

const ICON_BG = {
  blue:   "bg-blue-50 text-blue-600",
  violet: "bg-violet-50 text-violet-600",
  emerald:"bg-emerald-50 text-emerald-600",
  amber:  "bg-amber-50 text-amber-600",
  rose:   "bg-rose-50 text-rose-600",
};

export default function PracticeCard({ icon, title, description, difficulty, color = "blue", onStart, active }) {
  return (
    <div className={`group relative flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 ${
      active ? "border-blue-300 ring-2 ring-blue-100" : "border-slate-100"
    }`}>
      <div>
        <div className="mb-3 flex items-start justify-between">
          <span className={`rounded-xl p-2.5 ${ICON_BG[color]}`}>{icon}</span>
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${DIFF_STYLE[difficulty]}`}>
            {difficulty}
          </span>
        </div>
        <h3 className="font-bold text-slate-900">{title}</h3>
        <p className="mt-1.5 text-sm leading-5 text-slate-500">{description}</p>
      </div>
      <button
        onClick={onStart}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 active:scale-95"
      >
        Start Practice <ChevronRight size={14} />
      </button>
    </div>
  );
}
