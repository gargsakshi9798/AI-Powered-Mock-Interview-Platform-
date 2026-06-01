import PageHeader from "../../components/common/PageHeader";
import Card from "../../components/common/Card";

export default function Contact() {
  return (
    <>
      <PageHeader
        title="Contact"
        description="For hackathon demo, this is a static contact page."
      />

      <Card>
        <p className="text-slate-700">
          Email: support@interviewiq.demo
        </p>
        <p className="mt-2 text-slate-700">
          Team: InterviewIQ Hackathon Team
        </p>
      </Card>
    </>
  );
}
