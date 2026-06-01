import Card from "../common/Card";
import Badge from "../common/Badge";
import ProgressBar from "../common/ProgressBar";

export default function ScoreSummary({ report }) {
  const tone = report.category === "Strong" ? "green" : report.category === "Average" ? "yellow" : "red";

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-white">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Final Interview Readiness Score
          </p>
          <div className="mt-3 flex items-end gap-3">
            <h2 className="text-6xl font-black text-blue-700">{report.finalScore}</h2>
            <span className="mb-2 text-2xl font-bold text-slate-500">/100</span>
          </div>
        </div>

        <div className="space-y-3 md:text-right">
          <Badge tone={tone}>{report.category}</Badge>
          <p className="max-w-xl text-slate-700">{report.hiringReadiness}</p>
        </div>
      </div>

      <div className="mt-6">
        <ProgressBar value={report.finalScore} />
      </div>
    </Card>
  );
}
