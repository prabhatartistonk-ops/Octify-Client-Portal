import { Link } from "react-router-dom";
import { BookOpen, FlaskConical, Inbox, Workflow } from "lucide-react";
import { buttonClasses } from "../../../components/ui/buttonClasses";
import { canAccess } from "../../../lib/permissions";

const STEPS = [
  {
    module: "workflows",
    to: "/workflows",
    icon: Workflow,
    title: "Create a workflow",
    text: "Pick the checks your customers go through.",
  },
  {
    module: "verifications",
    to: "/verifications/users",
    icon: FlaskConical,
    title: "Run a test in Sandbox",
    text: "Use test data. Nothing is charged to your wallet.",
  },
  {
    module: "developers",
    to: "/developers",
    icon: BookOpen,
    title: "Connect your app",
    text: "Get API keys and add a webhook for results.",
  },
];

export function EmptyDashboard({ role, workspaceName }) {
  const steps = STEPS.filter((step) => canAccess(role, step.module));
  return (
    <section
      aria-labelledby="empty-title"
      className="flex flex-col items-center gap-6 rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center"
    >
      <span className="grid size-14 place-items-center rounded-full bg-brand-soft text-brand-fg">
        <Inbox className="size-7" aria-hidden="true" />
      </span>
      <div className="max-w-lg">
        <h2 id="empty-title" className="text-lg font-semibold">
          No verifications in {workspaceName ?? "this workspace"} yet
        </h2>
        <p className="mt-1 text-muted">
          Stats and charts appear here after the first customer starts a session.
          {steps.length > 0 ? " These steps get you there:" : " Ask an Admin to set up a workflow."}
        </p>
      </div>
      {steps.length > 0 && (
        <ol className="grid w-full max-w-3xl gap-3 text-left sm:grid-cols-3">
          {steps.map(({ module, to, icon: Icon, title, text }) => (
            <li key={module}>
              <Link
                to={to}
                className="flex h-full flex-col gap-2 rounded-xl border border-line bg-surface-muted/40 p-4 transition-colors hover:border-brand/40"
              >
                <Icon className="size-5 text-brand-fg" aria-hidden="true" />
                <span className="text-sm font-semibold text-ink">{title}</span>
                <span className="text-xs text-muted">{text}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {canAccess(role, "verifications") && (
        <Link to="/verifications/users" className={buttonClasses({ size: "md" })}>
          Create your first verification
        </Link>
      )}
    </section>
  );
}
