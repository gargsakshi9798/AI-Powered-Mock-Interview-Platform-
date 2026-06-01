import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip
} from "recharts";
import Card from "../common/Card";

export default function EvaluationRadarChart({ data }) {
  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold text-slate-900">Evaluation Parameters</h3>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="parameter" tick={{ fontSize: 12 }} />
            <PolarRadiusAxis domain={[0, 100]} />
            <Radar
              name="Score"
              dataKey="score"
              stroke="#16a34a"
              fill="#16a34a"
              fillOpacity={0.35}
            />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
