import { Link } from "react-router-dom";
import { MessageSquareWarning } from "lucide-react";
import { Alert } from "../../../components/ui/Alert";
import { CardHeader } from "../../../components/ui/Card";
import { STEPS } from "../data/onboardingConfig";

const stepOf = (section) => STEPS.find((step) => step.id === section);

// What Octify's reviewer asked for (PR-026, "Additional Information Required").
export function ReviewerRequests({ requests }) {
  return (
    <section aria-labelledby="requests-title" className="rounded-2xl border border-warning/40 bg-surface shadow-card">
      <CardHeader
        title={
          <span id="requests-title" className="flex items-center gap-2">
            <MessageSquareWarning className="size-4 text-warning" aria-hidden="true" />
            Requested by Octify
          </span>
        }
        description="Update these items, then send your request again from Review & submit."
      />
      <ul className="divide-y divide-line">
        {requests.map((request) => (
          <li key={request.id} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-start sm:gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-ink">{request.label}</p>
              <p className="mt-0.5 text-sm text-ink-soft">{request.message}</p>
            </div>
            <Link
              to={stepOf(request.section).to}
              className="shrink-0 text-sm font-semibold text-brand-fg hover:underline"
            >
              Update {stepOf(request.section).short.toLowerCase()}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The same requests, shown at the top of the form they belong to.
export function SectionRequests({ requests, section }) {
  const own = requests.filter((request) => request.section === section);
  if (!own.length) return null;
  return (
    <Alert tone="warning" title="Octify asked you to update">
      <ul className="mt-1 list-disc space-y-1 pl-4">
        {own.map((request) => (
          <li key={request.id}>
            <span className="font-medium text-ink">{request.label}:</span> {request.message}
          </li>
        ))}
      </ul>
    </Alert>
  );
}
