import { useState } from "react";
import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { Textarea } from "../../../components/ui/Textarea";
import { cn } from "../../../lib/utils";

// Publish check groups (PR-057). Each issue's tab decides its group; consent issues go to privacy.
const GROUPS = [
  { id: "info", label: "Required information", match: (issue) => issue.tab === "details" },
  {
    id: "steps",
    label: "Steps and dependencies",
    match: (issue) => issue.tab === "steps" && issue.step !== "consent" && issue.step !== "video",
  },
  { id: "countries", label: "Countries and documents", match: (issue) => issue.tab === "countries" },
  {
    id: "services",
    label: "Service availability",
    match: (issue) => issue.step === "video" || /available to your account/.test(issue.message),
  },
  { id: "rules", label: "Decision rules and conditions", match: (issue) => issue.tab === "rules" },
  { id: "retries", label: "Retries and session", match: (issue) => issue.tab === "retries" },
  { id: "screens", label: "Customer screens and redirects", match: (issue) => issue.tab === "preview" },
  { id: "privacy", label: "Privacy and consent", match: (issue) => issue.step === "consent" },
];

const groupOf = (issue) =>
  GROUPS.find((group) => group.id === "services").match(issue)
    ? "services"
    : GROUPS.find((group) => group.match(issue))?.id;

/*
  7.14 Publish (PR-057, PR-058): every check must pass. Warnings can be published with. Publishing creates
  the next version; running sessions stay on theirs.
*/
export function PublishModal({ workflow, issues, onGoTo, onPublish, onClose }) {
  const [note, setNote] = useState("");
  const [publishing, setPublishing] = useState(false);
  const errors = issues.filter((issue) => issue.level === "error");
  const next = (workflow.draft?.fromVersion ?? workflow.version) + 1;

  const publish = () => {
    setPublishing(true);
    setTimeout(() => onPublish(note.trim()), 600);
  };

  return (
    <Modal
      title={`Publish ${workflow.name}`}
      description={
        errors.length
          ? `Fix ${errors.length} ${errors.length === 1 ? "problem" : "problems"} before publishing.`
          : `This becomes version ${next}. New sessions use it; sessions already started keep their version.`
      }
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={publish} disabled={errors.length > 0} loading={publishing}>
            Publish v{next}
          </Button>
        </>
      }
    >
      <ul className="divide-y divide-line rounded-xl border border-line">
        {GROUPS.map((group) => {
          const found = issues.filter((issue) => groupOf(issue) === group.id);
          const hasError = found.some((issue) => issue.level === "error");
          const Icon = hasError ? CircleAlert : found.length ? TriangleAlert : CircleCheck;
          return (
            <li key={group.id} className="px-4 py-3">
              <div className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    hasError ? "text-danger" : found.length ? "text-warning" : "text-success",
                  )}
                  aria-hidden="true"
                />
                <span className="flex-1 text-sm font-medium text-ink">{group.label}</span>
                <span className="text-xs text-muted">
                  {hasError ? "Needs fixing" : found.length ? "Check" : "Ready"}
                </span>
              </div>
              {found.length > 0 && (
                <ul className="mt-2 flex flex-col gap-1.5 pl-6.5">
                  {found.map((issue) => (
                    <li key={issue.message} className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                      <span className={issue.level === "error" ? "text-ink" : "text-ink-soft"}>{issue.message}</span>
                      <button
                        type="button"
                        onClick={() => onGoTo(issue.tab, issue.step)}
                        className="shrink-0 text-xs font-semibold text-brand-fg hover:underline"
                      >
                        Go to
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {!errors.length && (
        <div className="mt-4">
          <Textarea
            label="What changed"
            hint="Optional. Shown in the version history."
            maxLength={200}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={2}
          />
        </div>
      )}
    </Modal>
  );
}
