import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/common/Card";

const steps = [
  "Candidate enters resume details",
  "Candidate enters target job description",
  "System analyzes matching and missing skills",
  "AI interviewer asks adaptive questions",
  "Candidate answers within fixed time limit",
  "System evaluates accuracy, clarity, depth, relevance, and time efficiency",
  "Final readiness score and feedback report are generated"
];

export default function HowItWorks() {
  return (
    <>
      <PageHeader
        title="How It Works"
        description="A clean interview pipeline from resume analysis to final hiring readiness."
      />

      <div className="space-y-4">
        {steps.map((step, index) => (
          <Card key={step} className="flex items-center gap-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 font-bold text-white">
              {index + 1}
            </div>
            <p className="font-semibold text-slate-800">{step}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
