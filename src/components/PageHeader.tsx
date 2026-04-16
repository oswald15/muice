export function PageHeader({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-muice-green md:text-4xl">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600 md:text-base">{description}</p>
      </div>
      {action}
    </div>
  );
}
