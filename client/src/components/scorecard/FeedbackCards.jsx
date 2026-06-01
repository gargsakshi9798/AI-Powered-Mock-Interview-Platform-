import Card from "../common/Card";

export default function FeedbackCards({ strengths, weaknesses, actionPlan }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <FeedbackCard title="Strengths" items={strengths} tone="green" />
      <FeedbackCard title="Weaknesses" items={weaknesses} tone="red" />
      <FeedbackCard title="Action Plan" items={actionPlan} tone="blue" />
    </div>
  );
}

function FeedbackCard({ title, items, tone }) {
  const tones = {
    green: "text-green-700",
    red: "text-red-700",
    blue: "text-blue-700"
  };

  return (
    <Card>
      <h3 className={`mb-4 text-lg font-bold ${tones[tone]}`}>{title}</h3>
      <ul className="ml-5 list-disc space-y-2 text-slate-700">
        {items.map((item, index) => (
          <li key={`${title}-${index}`}>{item}</li>
        ))}
      </ul>
    </Card>
  );
}
