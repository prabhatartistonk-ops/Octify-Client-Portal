import { useT } from "../../hooks/useT";

export function PageHeader({ title, description, actions }) {
  const t = useT();
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{t(title)}</h1>
        {description && <p className="mt-1 max-w-2xl text-muted">{t(description)}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
