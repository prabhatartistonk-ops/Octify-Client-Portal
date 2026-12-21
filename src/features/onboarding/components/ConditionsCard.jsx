import { ShieldAlert } from "lucide-react";
import { CardHeader } from "../../../components/ui/Card";

// Restrictions or company-specific conditions Octify applied with the approval (PR-026).
export function ConditionsCard({ conditions }) {
  if (!conditions.length) return null;
  return (
    <section aria-labelledby="conditions-title" className="rounded-2xl border border-line bg-surface shadow-card">
      <CardHeader
        title={
          <span id="conditions-title" className="flex items-center gap-2">
            <ShieldAlert className="size-4 text-info" aria-hidden="true" />
            Conditions on your account
          </span>
        }
        description="Set by Octify with your approval. Contact support to change them."
      />
      <ul className="flex flex-col gap-2.5 px-6 py-5">
        {conditions.map((condition) => (
          <li key={condition} className="flex gap-2.5 text-sm text-ink-soft">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-info" aria-hidden="true" />
            {condition}
          </li>
        ))}
      </ul>
    </section>
  );
}
