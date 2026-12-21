import { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, Code2, UserPlus, Workflow, X } from "lucide-react";

const ICONS = { webhook: Code2, team: UserPlus, kyb: Building2, workflow: Workflow };

// Next setup steps for a new account (PR-041: helpful guidance for empty accounts).
export function SetupChecklist({ steps }) {
  const [hidden, setHidden] = useState(false);
  const pending = steps.filter((step) => !step.done);
  if (hidden || pending.length === 0) return null;
  const done = steps.length - pending.length;

  return (
    <section aria-labelledby="setup-title" className="relative rounded-2xl border border-line bg-surface">
      <h2 id="setup-title" className="sr-only">
        Finish setting up: {done} of {steps.length} steps done
      </h2>
      <ul className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
        {pending.slice(0, 3).map((step) => {
          const Icon = ICONS[step.id] ?? Workflow;
          return (
            <li key={step.id}>
              <Link
                to={step.to}
                className="flex h-full items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-muted/60"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-muted">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate font-semibold text-ink">{step.label}</span>
                  <span className="mt-0.5 block truncate text-sm text-muted">{step.text}</span>
                </span>
                <span className="shrink-0 text-sm text-ink-soft">{step.action}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label="Hide setup steps"
        className="absolute -top-2.5 -right-2.5 grid size-6 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink"
      >
        <X className="size-3.5" />
      </button>
    </section>
  );
}
