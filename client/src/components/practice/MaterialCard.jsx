const ICON_STYLE = {
  blue:   "bg-blue-50 text-blue-600",
  emerald:"bg-emerald-50 text-emerald-600",
  violet: "bg-violet-50 text-violet-600",
  amber:  "bg-amber-50 text-amber-600",
};

export default function MaterialCard({ icon, title, points, color = "blue" }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="mb-3 flex items-center gap-2.5">
        <span className={`rounded-xl p-2 ${ICON_STYLE[color]}`}>{icon}</span>
        <h4 className="font-bold text-slate-900">{title}</h4>
      </div>
      <ul className="space-y-1.5">
        {points.map((p, i) => (
          <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
