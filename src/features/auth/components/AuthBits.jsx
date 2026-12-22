import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

// "or" separator between the sign-in options and the password form.
export function AuthDivider({ label = "or" }) {
  return (
    <div className="my-6 flex items-center short:my-4 gap-4 text-sm text-muted">
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function BackLink({ to = "/login", children = "Back to sign in" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1.5 font-medium text-brand-fg hover:underline">
      <ArrowLeft className="size-4" aria-hidden="true" />
      {children}
    </Link>
  );
}

export function TextLink({ to, children }) {
  return (
    <Link to={to} className="font-medium text-brand-fg underline-offset-4 hover:underline">
      {children}
    </Link>
  );
}

export function DemoHints({ hints = [] }) {
  if (!import.meta.env.DEV || hints.length === 0) return null;
  return null;
}
