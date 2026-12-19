import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// "or" separator between the password form and SSO.
export function AuthDivider({ label = "or" }) {
  return (
    <div className="my-6 flex items-center gap-4 text-xs font-medium tracking-wide text-muted uppercase">
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function BackLink({ to = "/login", children = "Back to sign in" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1.5 font-semibold text-brand-fg hover:underline">
      <ArrowLeft className="size-4" aria-hidden="true" />
      {children}
    </Link>
  );
}

export function TextLink({ to, children }) {
  return (
    <Link to={to} className="font-semibold text-brand-fg underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}

export function DemoHints({ hints = [] }) {
  if (!import.meta.env.DEV || hints.length === 0) return null;
  return (
    <aside className=" ">
      {/* <p className="mb-2 flex items-center gap-1.5 font-semibold text-ink-soft">
        <FlaskConical className="size-3.5" aria-hidden="true" />
        Demo mode (development only)
      </p>
      <ul className="list-disc space-y-1 pl-4">
        {hints.map((hint) => (
          <li key={hint}>{hint}</li>
        ))}
      </ul> */}
    </aside>
  );
}
