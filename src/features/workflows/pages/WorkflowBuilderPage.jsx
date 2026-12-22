import { useMemo, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  Archive,
  ArrowLeft,
  Check,
  CirclePause,
  CirclePlay,
  Copy,
  Eye,
  PencilLine,
  RotateCcw,
  Rocket,
  Workflow as WorkflowIcon,
} from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedTabPanel } from "../../../components/motion/Animated";
import { TabIndicator } from "../../../components/motion/TabIndicator";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { EmptyView } from "../../../components/ui/StatusViews";
import { memberName, workspaceName } from "../../../lib/demoData";
import { cn } from "../../../lib/utils";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { CountriesSection } from "../components/builder/CountriesSection";
import { PreviewSection } from "../components/builder/PreviewSection";
import { RetriesSection } from "../components/builder/RetriesSection";
import { RulesSection } from "../components/builder/RulesSection";
import { StepsSection } from "../components/builder/StepsSection";
import { TestSection } from "../components/builder/TestSection";
import { VersionsSection } from "../components/builder/VersionsSection";
import { PublishModal } from "../components/PublishModal";
import { WorkflowStatusBadge } from "../components/WorkflowBadges";
import { DetailsModal, DuplicateModal, StatusModal } from "../components/WorkflowModals";
import { useWorkflows, useWorkflowsStore } from "../stores/useWorkflowsStore";
import { getWorkflowAccess } from "../utils/access";
import { validateWorkflow } from "../utils/validate";

const SECTIONS = [
  { id: "steps", label: "Steps" },
  { id: "countries", label: "Countries and documents" },
  { id: "rules", label: "Rules" },
  { id: "retries", label: "Retries and session" },
  { id: "preview", label: "Customer screens" },
  { id: "test", label: "Test" },
  { id: "versions", label: "Versions" },
];

const shortTime = (iso) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso),
  );

/*
  7.3 Workflow builder (PR-046 to PR-058). Changes save as you go. A published workflow is never edited in
  place: changes go into a draft of the next version until it's published.
*/
export default function WorkflowBuilderPage() {
  const { id, section = "steps" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const role = useAuthStore((state) => state.user?.role);
  const access = getWorkflowAccess(role);
  const workflows = useWorkflows();
  const workflow = workflows.find((item) => item.id === id);
  const saveConfig = useWorkflowsStore((state) => state.saveConfig);
  const discardDraft = useWorkflowsStore((state) => state.discardDraft);
  const publish = useWorkflowsStore((state) => state.publish);
  const [dialog, setDialog] = useState(null);
  const [savedAt, setSavedAt] = useState(null);
  const [published, setPublished] = useState(null);
  const [conflict, setConflict] = useState(false);

  const config = workflow?.draft?.config ?? workflow?.config;
  const issues = useMemo(() => (workflow ? validateWorkflow(workflow, config) : []), [workflow, config]);

  if (!workflow)
    return (
      <EmptyView
        icon={WorkflowIcon}
        title="Workflow not found"
        text="It may have been removed, or the link is wrong."
        action={
          <Link to="/workflows" className="text-sm font-semibold text-brand-fg hover:underline">
            Back to workflows
          </Link>
        }
      />
    );

  const readOnly = !access.canEdit || workflow.status === "Archived";
  const errors = issues.filter((issue) => issue.level === "error");
  const isDraftOfPublished = Boolean(workflow.draft);
  const canPublish =
    access.canPublish && workflow.status !== "Archived" && (workflow.status === "Draft" || isDraftOfPublished);
  const nextVersion = (workflow.draft?.fromVersion ?? workflow.version) + 1;
  const tabErrors = (tab) => errors.filter((issue) => issue.tab === tab).length;

  const change = (next) => {
    saveConfig(workflow.id, next);
    setSavedAt(new Date().toISOString());
  };
  const goTo = (tab, step) => {
    setDialog(null);
    if (tab === "details") return setDialog({ type: "details" });
    navigate(`/workflows/${workflow.id}/${tab}`, { state: step ? { step } : null });
  };
  // Publishing never overwrites a change made elsewhere after the dialog opened (PR-422).
  const onPublish = (note) => {
    if (dialog?.base && dialog.base !== `${workflow.version}|${workflow.updatedAt}`) {
      setDialog(null);
      setConflict(true);
      return;
    }
    publish(workflow.id, note);
    setDialog(null);
    setConflict(false);
    setPublished(nextVersion);
  };

  const menu = [
    {
      label: "Edit details",
      icon: PencilLine,
      onSelect: () => setDialog({ type: "details" }),
      hidden: !access.canEdit || workflow.status === "Archived",
    },
    { label: "Duplicate", icon: Copy, onSelect: () => setDialog({ type: "duplicate" }), hidden: !access.canEdit },
    {
      label: "Discard draft",
      icon: RotateCcw,
      danger: true,
      onSelect: () => setDialog({ type: "discard" }),
      hidden: !access.canEdit || !isDraftOfPublished,
    },
    {
      label: "Deactivate",
      icon: CirclePause,
      onSelect: () => setDialog({ type: "deactivate" }),
      hidden: !access.canChangeStatus || workflow.status !== "Published",
    },
    {
      label: "Reactivate",
      icon: CirclePlay,
      onSelect: () => setDialog({ type: workflow.versions.length ? "reactivate" : "restoreDraft" }),
      hidden: !access.canChangeStatus || !["Inactive", "Archived"].includes(workflow.status),
    },
    {
      label: "Archive",
      icon: Archive,
      danger: true,
      onSelect: () => setDialog({ type: "archive" }),
      hidden: !access.canChangeStatus || workflow.status === "Archived",
    },
  ];

  const sectionProps = { workflow, config, issues, readOnly, onChange: change, onGoTo: goTo };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link to="/workflows" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Workflows
        </Link>
        <div className="mt-2 flex flex-wrap items-start gap-x-4 gap-y-3">
          <div className="min-w-0 flex-1 basis-full md:basis-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold text-ink">{workflow.name}</h1>
              <WorkflowStatusBadge status={workflow.status} />
              <span className="rounded-md bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink-soft">
                {workflow.type === "kyb" ? "KYB" : "KYC"}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">
              {workflow.version ? `Live version v${workflow.version}` : "Never published"}
              {isDraftOfPublished && ` · Draft v${nextVersion}`} · {workspaceName(workflow.workspaceId)} · Updated{" "}
              {shortTime(workflow.draft?.updatedAt ?? workflow.updatedAt)} by{" "}
              {memberName(workflow.draft?.updatedBy ?? workflow.updatedBy) ?? "your team"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {savedAt && !readOnly && (
              <span
                key={savedAt}
                className="animate-fade-in inline-flex items-center gap-1 text-xs text-muted"
                role="status"
              >
                <Check className="size-3.5 text-success" aria-hidden="true" />
                {isDraftOfPublished ? "Saved to draft" : "Saved"}
              </span>
            )}
            {section !== "preview" && (
              <Button size="sm" variant="outline" onClick={() => navigate(`/workflows/${workflow.id}/preview`)}>
                <Eye className="size-4" aria-hidden="true" />
                Preview
              </Button>
            )}
            {canPublish && (
              <Button
                size="sm"
                onClick={() => setDialog({ type: "publish", base: `${workflow.version}|${workflow.updatedAt}` })}
              >
                <Rocket className="size-4" aria-hidden="true" />
                Publish
                {errors.length > 0 && (
                  <span className="ml-0.5 rounded-full bg-white/25 px-1.5 text-xs tabular-nums">{errors.length}</span>
                )}
              </Button>
            )}
            <ActionMenu items={menu} label="Workflow actions" />
          </div>
        </div>
      </div>

      {conflict && (
        <Alert tone="warning" title="Nothing was published">
          This workflow was changed or published somewhere else after you opened Publish. Check the latest version, then
          publish again.
        </Alert>
      )}
      {published && (
        <Alert tone="success" title={`Version ${published} is live`}>
          New sessions use it now. Sessions already started finish on their own version.
        </Alert>
      )}
      {workflow.status === "Archived" && (
        <Alert tone="info" title="Archived">
          It can't start sessions and can't be edited.{" "}
          {access.canChangeStatus && "Reactivate it from the actions menu to use it again."}
        </Alert>
      )}
      {workflow.status === "Inactive" && (
        <Alert tone="warning" title="Inactive">
          New sessions can't use it. Sessions already started finish on their version.
        </Alert>
      )}
      {isDraftOfPublished && workflow.status !== "Archived" && (
        <Alert tone="info" title={`You're editing a draft of v${nextVersion}`}>
          Customers keep using v{workflow.version} until you publish. Discard the draft to go back to v
          {workflow.version}.
        </Alert>
      )}
      {!access.canEdit && (
        <Alert tone="info">You can view this workflow. Only admins and managers can change it.</Alert>
      )}

      <nav
        aria-label="Builder sections"
        className="-mb-1 flex scrollbar-none gap-1 overflow-x-auto border-b border-line"
      >
        {SECTIONS.map((item) => (
          <NavLink
            key={item.id}
            to={`/workflows/${workflow.id}/${item.id}`}
            className={() =>
              cn(
                "relative -mb-px inline-flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors",
                section === item.id ? "text-ink" : "text-muted hover:text-ink",
              )
            }
            aria-current={section === item.id ? "page" : undefined}
          >
            {item.label}
            {tabErrors(item.id) > 0 && (
              <span
                className="grid min-w-5 place-items-center rounded-full bg-danger-soft px-1 text-xs text-danger tabular-nums"
                aria-label={`${tabErrors(item.id)} ${tabErrors(item.id) === 1 ? "problem" : "problems"}`}
              >
                {tabErrors(item.id)}
              </span>
            )}
            {section === item.id && <TabIndicator group="builder-sections" />}
          </NavLink>
        ))}
      </nav>

      <AnimatedTabPanel key={section}>
        {section === "steps" && <StepsSection {...sectionProps} initialStep={location.state?.step} />}
        {section === "countries" && <CountriesSection {...sectionProps} />}
        {section === "rules" && <RulesSection {...sectionProps} />}
        {section === "retries" && <RetriesSection {...sectionProps} />}
        {section === "preview" && <PreviewSection {...sectionProps} />}
        {section === "test" && (
          <TestSection workflow={workflow} config={config} issues={issues} canTest={access.canTest} />
        )}
        {section === "versions" && <VersionsSection workflow={workflow} />}
        {!SECTIONS.some((item) => item.id === section) && (
          <EmptyView icon={WorkflowIcon} title="Section not found" text="Choose a section above." />
        )}
      </AnimatedTabPanel>

      <AnimatePresence>
        {dialog?.type === "publish" && (
          <PublishModal
            workflow={workflow}
            issues={issues}
            onGoTo={goTo}
            onPublish={onPublish}
            onClose={() => setDialog(null)}
          />
        )}
        {dialog?.type === "details" && (
          <DetailsModal workflow={workflow} workflows={workflows} onClose={() => setDialog(null)} />
        )}
        {dialog?.type === "duplicate" && (
          <DuplicateModal
            workflow={workflow}
            onClose={() => setDialog(null)}
            onDone={(copyId) => {
              setDialog(null);
              navigate(`/workflows/${copyId}`);
            }}
          />
        )}
        {["deactivate", "reactivate", "archive", "restoreDraft"].includes(dialog?.type) && (
          <StatusModal workflow={workflow} action={dialog.type} onClose={() => setDialog(null)} />
        )}
        {dialog?.type === "discard" && (
          <Modal
            title="Discard draft?"
            description={workflow.name}
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    discardDraft(workflow.id);
                    setSavedAt(null);
                    setDialog(null);
                  }}
                >
                  Discard draft
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              All unpublished changes are removed. The workflow goes back to v{workflow.version}, which customers use
              now.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
