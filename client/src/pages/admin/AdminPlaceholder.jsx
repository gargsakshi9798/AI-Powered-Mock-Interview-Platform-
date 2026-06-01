import Card from "../../components/common/Card";
import PageHeader from "../../components/common/PageHeader";

export default function AdminPlaceholder({ title }) {
  return (
    <>
      <PageHeader
        title={title}
        description={`${title} module for admin-level monitoring and management.`}
      />

      <Card>
        <p className="leading-7 text-slate-700">
          This page is ready as a professional placeholder. You can connect real database
          data later using APIs.
        </p>
      </Card>
    </>
  );
}
