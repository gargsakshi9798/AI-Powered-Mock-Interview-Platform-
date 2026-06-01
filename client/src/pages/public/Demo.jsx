import { useNavigate } from "react-router-dom";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import PageHeader from "../../components/common/PageHeader";
import { useAuth } from "../../context/AuthContext";

export default function Demo() {
  const navigate = useNavigate();
  const { switchRole } = useAuth();

  const startDemo = () => {
    switchRole("candidate");
    navigate("/candidate/interview/new");
  };

  return (
    <>
      <PageHeader
        title="Live Demo"
        description="Start a demo interview using sample resume and sample job description."
      />

      <Card>
        <p className="mb-5 text-slate-700">
          This demo directly opens the candidate interview setup screen.
        </p>
        <Button onClick={startDemo}>Start Demo Interview</Button>
      </Card>
    </>
  );
}
