import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_COMPANY, DEMO_WORKSPACES } from "../../../lib/demoData";
import { Segmented } from "../../workflows/components/builder/parts";
import { ARTICLES } from "../data/articles";
import { PRIORITIES, TICKET_CATEGORIES } from "../data/supportConfig";
import { AttachmentPicker } from "./SupportParts";

// Articles that usually answer a ticket in each category.
const SUGGEST = {
  api: "integrations",
  sdk: "integrations",
  webhook: "integrations",
  storage: "storage",
  billing: "billing",
  security: "security",
  verification: "errors",
  account: "setup",
};

// 14.5 New support ticket (PR-337, PR-338).
export function NewTicketModal({ user, onClose, onCreate }) {
  const [values, setValues] = useState({
    subject: "",
    category: "verification",
    priority: "Normal",
    workspace: "none",
    description: "",
    files: [],
  });
  const [submitted, setSubmitted] = useState(false);
  const set = (patch) => setValues((current) => ({ ...current, ...patch }));
  const errors = {
    subject: values.subject.trim().length < 5 ? "Add a short subject, at least 5 characters." : "",
    description:
      values.description.trim().length < 20
        ? "Tell us a bit more: what happened, and a session ID if there is one."
        : "",
  };
  const suggestions = ARTICLES.filter((article) => article.category === SUGGEST[values.category]).slice(0, 3);

  function submit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (errors.subject || errors.description) return;
    onCreate({
      ...values,
      subject: values.subject.trim(),
      description: values.description.trim(),
      workspace: values.workspace === "none" ? null : values.workspace,
    });
  }

  return (
    <Modal
      title="New support ticket"
      description={`From ${user?.name ?? "you"}, ${DEMO_COMPANY.name}`}
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="ticket-form">
            Send ticket
          </Button>
        </>
      }
    >
      <form id="ticket-form" noValidate onSubmit={submit} className="flex flex-col gap-5">
        <Input
          label="Subject"
          required
          maxLength={120}
          value={values.subject}
          onChange={(event) => set({ subject: event.target.value })}
          error={submitted ? errors.subject : ""}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select
            label="Category"
            options={Object.entries(TICKET_CATEGORIES).map(([value, label]) => ({ value, label }))}
            value={values.category}
            onChange={(category) => set({ category })}
            menuClassName="w-full"
          />
          <Select
            label="Workspace"
            hint="Optional"
            options={[
              { value: "none", label: "Not about one workspace" },
              ...DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={values.workspace}
            onChange={(workspace) => set({ workspace })}
            menuClassName="w-full"
          />
        </div>
        {suggestions.length > 0 && (
          <div className="rounded-xl bg-surface-muted/60 px-4 py-3">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <BookOpen className="size-3.5" aria-hidden="true" />
              These might answer it straight away
            </p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {suggestions.map((article) => (
                <li key={article.id}>
                  <Link
                    to={`/support/help/${article.id}`}
                    onClick={onClose}
                    className="text-sm text-brand-fg hover:underline"
                  >
                    {article.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <p className="mb-2 text-sm font-medium text-ink">How urgent is it?</p>
          <Segmented
            label="Priority"
            group="ticket-priority"
            options={Object.keys(PRIORITIES).map((value) => ({ value, label: value }))}
            value={values.priority}
            onChange={(priority) => set({ priority })}
          />
          <p className="mt-1.5 text-xs text-muted">
            First reply: {PRIORITIES[values.priority].toLowerCase()}. Octify support may change the priority after
            reading it.
          </p>
        </div>
        <Textarea
          label="What's happening?"
          required
          rows={5}
          maxLength={4000}
          value={values.description}
          onChange={(event) => set({ description: event.target.value })}
          error={submitted ? errors.description : ""}
        />
        <AttachmentPicker files={values.files} onChange={(files) => set({ files })} />
      </form>
    </Modal>
  );
}
