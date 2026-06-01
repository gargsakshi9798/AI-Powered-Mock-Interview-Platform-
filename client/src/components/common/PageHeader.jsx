export default function PageHeader({ title, description, action }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-950">{title}</h1>
        {description && <p className="mt-2 max-w-3xl text-slate-600">{description}</p>}
      </div>

      {action && <div>{action}</div>}
    </div>
  );
}
