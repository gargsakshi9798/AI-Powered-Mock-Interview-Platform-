const LEVELS = [
  { label: "Easy",   desc: "Fundamentals & definitions",  color: "emerald" },
  { label: "Medium", desc: "Application & scenarios",     color: "amber"   },
  { label: "Hard",   desc: "Deep dive & system design",   color: "red"     },
];

const STYLES = {
  emerald: { active: "border-emerald-500 bg-emerald-500 text-white", dot: "bg-emerald-400" },
  amber:   { active: "border-amber-500 bg-amber-500 text-white",     dot: "bg-amber-400"   },
  red:     { active: "border-red-500 bg-red-500 text-white",         dot: "bg-red-400"     },
};

export default function DifficultySelector({ selected, onChange }) {
  return (
    <div>
      <h2 className="mb-3 font-bold text-slate-900">Select Difficulty</h2>
      <div className="flex flex-wrap gap-3">
        {LEVELS.map(({ label, desc, color }) => {
          const isActive = selected === label;
          const s = STYLES[color];
          return (
            <button
              key={label}
              onClick={() => onChange(label)}
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-2.5 text-left transition-all duration-150 ${
                isActive
                  ? `${s.active} shadow-sm`
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${isActive ? "bg-white/70" : s.dot}`} />
              <div>
                <p className="text-sm font-bold leading-none">{label}</p>
                <p className={`mt-0.5 text-xs ${isActive ? "text-white/70" : "text-slate-400"}`}>{desc}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
