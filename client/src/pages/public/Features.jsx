import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/common/Card";

const features = [
  "Resume skill extraction",
  "Job description analysis",
  "Adaptive question difficulty",
  "Technical and behavioral interview flow",
  "Strict timer-based performance check",
  "Objective scoring out of 100",
  "Early termination decision logic",
  "Professional scorecard with graphs"
];

export default function Features() {
  return (
    <>
      <PageHeader
        title="Features"
        description="Everything needed to simulate a real-world technical interview experience."
      />

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <Card key={feature}>
            <h3 className="font-bold text-slate-900">{feature}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Built for hackathon evaluation with clean logic and practical output.
            </p>
          </Card>
        ))}
      </div>
    </>
  );
}
