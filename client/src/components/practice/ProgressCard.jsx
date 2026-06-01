const TONE = {
  blue:   { bg: "bg-blue-50",    text: "text-blue-600",    icon: "bg-blue-100"    },
  emerald:{ bg: "bg-emerald-50", text: "text-emerald-600", icon: "bg-emerald-100" },
  amber:  { bg: "bg-amber-50",   text: "text-amber-600",   icon: "bg-amber-100"   },
  violet: { bg: "bg-violet-50",  text: "text-violet-600",  icon: "bg-violet-100"  },
};

export default function ProgressCard({ icon, label, value, sub, tone = "blue" }) {
  const t = TONE[tone];
  return (
    <div className={`rounded-2xl border border-slate-100 bg-white p-5 shadow-sm`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</p>
          <p className={`mt-2 text-3xl font-black ${t.text}`}>{value}</p>
          {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
        </div>
        <span className={`rounded-xl p-2.5 ${t.icon} ${t.text}`}>{icon}</span>
      </div>
    </div>
  );
}
