import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  ChevronUp,
  ChevronRight,
  ImageIcon,
  Lock,
  Maximize2,
  Play,
  ScanFace,
  TriangleAlert,
  Workflow,
  X,
} from "lucide-react";
import { m } from "motion/react";
import { getCountry } from "../../../lib/countries";
import { memberName } from "../../../lib/demoData";
import { formatDate } from "../../../lib/formatters";
import { tabContent } from "../../../lib/motion";
import { cn } from "../../../lib/utils";
import { DOCUMENT_TYPES } from "../data/verificationsConfig";
import { buildDetail } from "../data/verificationsDemo";
import { sessionImages } from "../utils/sessionImages";
import { Avatar } from "./Avatar";
import { SessionStatusBadge } from "./StatusBadges";
import { workflowName } from "../../workflows/stores/useWorkflowsStore";

const DOT = {
  Passed: "bg-success",
  Failed: "bg-danger",
  Error: "bg-danger",
  Warning: "bg-warning",
  "Manual Review Required": "bg-warning",
  "In Progress": "bg-chart-1",
};

function checkValue(check) {
  if (check.outcome && check.outcome !== "—") return check.outcome;
  const confidence = check.rows?.find(([label]) => label === "Confidence")?.[1];
  if (check.status === "Passed" && confidence && confidence !== "—") return confidence;
  return check.status;
}

// Read-only side panel for a session picked in the list. Decisions are made in Manual Review (PR-207).
export function QuickView({ record, index, total, access, onMove, onClose }) {
  const detail = useMemo(() => buildDetail(record), [record]);
  const images = useMemo(() => sessionImages(record, detail.customer), [record, detail]);
  const doc = DOCUMENT_TYPES[record.documentType];
  const passed = detail.checks.filter((check) => check.status === "Passed").length;
  const reasons = detail.risk.factors.filter(
    (factor) => !factor.startsWith("All checks") && !factor.startsWith("Not enough"),
  );

  const details = [
    ["Session ID", record.id],
    ["Email", access.canSeeCustomer ? detail.customer.email : null],
    ["Phone", access.canSeeCustomer ? detail.customer.phone : null],
    ["Date of birth", access.canSeeCustomer ? `${detail.customer.dateOfBirth} · ${detail.customer.age}` : null],
    ["Document", doc?.label],
    ["Address", access.canSeeCustomer ? detail.customer.address : null],
    ["Created", formatDate(record.createdAt)],
    ["Completed", record.completedAt ? formatDate(record.completedAt) : "Not yet"],
    ["Assigned reviewer", memberName(record.reviewer) ?? "Unassigned"],
  ];

  return (
    <aside aria-label={`Session ${record.id}`} className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex h-12 shrink-0 items-center gap-1 border-b border-line px-3">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={index === 0}
          aria-label="Previous session"
          className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink disabled:opacity-40"
        >
          <ChevronUp className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={index === total - 1}
          aria-label="Next session"
          className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink disabled:opacity-40"
        >
          <ChevronDown className="size-4" />
        </button>
        <span className="ml-1 text-sm text-muted tabular-nums">
          {index + 1} of {total}
        </span>
        <div className="ml-auto flex items-center gap-1">
          <Link
            to={`/verifications/users/${record.id}`}
            className="inline-flex h-8 items-center rounded-full border border-line px-3 text-sm font-medium text-ink hover:bg-surface-muted"
          >
            Open
          </Link>
          <Link
            to={`/verifications/users/${record.id}`}
            aria-label="Open full page"
            className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
          >
            <Maximize2 className="size-4" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      <m.div {...tabContent} className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-6 p-5">
          <div className="flex items-start gap-4">
            <Avatar name={access.canSeeCustomer ? record.customerName : null} country={record.country} size="lg" />
            <div className="min-w-0">
              <p className="truncate text-xl font-semibold">
                {access.canSeeCustomer ? record.customerName : "Name hidden"}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
                <span className="rounded-md bg-surface-muted px-1.5 py-0.5 font-mono text-xs">
                  {record.ref ?? record.id}
                </span>
                {record.environment === "sandbox" && (
                  <span className="rounded-md bg-sandbox-soft px-1.5 py-0.5 text-xs font-medium text-sandbox">
                    Sandbox
                  </span>
                )}
                {getCountry(record.country)?.name} · {doc?.label}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <SessionStatusBadge status={record.status} />
            <span className="inline-flex items-center gap-1.5 rounded-md border border-line px-2 py-0.5 text-xs font-medium text-ink-soft">
              <Workflow className="size-3.5" aria-hidden="true" />
              {workflowName(record.workflow)}
            </span>
          </div>

          {record.status === "review" && access.canOpenReview && (
            <Link
              to={`/review/${record.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm font-medium text-warning hover:border-warning/60"
            >
              Waiting for a reviewer's decision
              <span className="inline-flex items-center gap-1 font-semibold">
                Review
                <ChevronRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
          )}

          {reasons.length > 0 && (
            <section className="overflow-hidden rounded-xl border border-line">
              <h3 className="border-b border-line px-4 py-2.5 text-sm text-ink-soft">
                {record.status === "review" ? "Why this is in review" : "Risk signals"}
              </h3>
              <ul className="divide-y divide-line">
                {reasons.map((reason) => (
                  <li key={reason}>
                    <Link
                      to={`/verifications/users/${record.id}`}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface-muted/60"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-warning-soft text-warning">
                        <TriangleAlert className="size-3.5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{reason}</span>
                      <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h3 className="mb-2 text-sm font-semibold">Images</h3>
            {!access.canSeeDocuments ? (
              <p className="flex items-center gap-2 text-sm text-muted">
                <Lock className="size-4" aria-hidden="true" /> Your role can't view images.
              </p>
            ) : record.progress.done === 0 ? (
              <p className="text-sm text-muted">No images yet.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {[
                  { label: "Front", icon: ImageIcon, src: images.front },
                  { label: "Selfie", icon: ScanFace, src: images.selfie, biometric: true },
                  { label: "Liveness video", icon: Play, src: images.liveness, biometric: true },
                ].map((item) => (
                  <Link key={item.label} to={`/verifications/users/${record.id}`} className="flex flex-col gap-1.5">
                    <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-lg border border-line bg-surface-muted text-muted">
                      {item.biometric && !access.canSeeBiometrics ? (
                        <Lock className="size-5" />
                      ) : (
                        <>
                          <img src={item.src} alt="" className="size-full object-cover" />
                          {item.icon === Play && (
                            <span className="absolute grid size-7 place-items-center rounded-full bg-black/55 text-white">
                              <Play className="size-3.5" aria-hidden="true" />
                            </span>
                          )}
                        </>
                      )}
                    </span>
                    <span className="text-xs text-muted">{item.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-6 xl:grid-cols-2">
            <section>
              <h3 className="mb-2 flex justify-between text-sm font-semibold">
                Checks
                <span className="font-normal text-muted">
                  {passed} of {detail.checks.length} passed
                </span>
              </h3>
              <ul className="divide-y divide-line rounded-xl border border-line">
                {detail.checks.map((check) => (
                  <li key={check.key} className="flex items-center gap-3 px-3.5 py-2.5 text-sm">
                    <span className="min-w-0 flex-1 truncate text-ink">
                      {check.title.replace(" and authenticity", "")}
                    </span>
                    <span className="shrink-0 text-ink-soft">{checkValue(check)}</span>
                    <span
                      className={cn("size-2 shrink-0 rounded-full", DOT[check.status] ?? "bg-line-strong")}
                      aria-hidden="true"
                    />
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h3 className="mb-2 text-sm font-semibold">Details</h3>
              <dl className="divide-y divide-line">
                {details.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-[7rem_1fr] gap-3 py-2 text-sm">
                    <dt className="text-muted">{label}</dt>
                    <dd className="min-w-0 truncate text-ink">{value ?? <span className="text-muted">Hidden</span>}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          {record.previousSessionId && (
            <section>
              <h3 className="mb-2 text-sm font-semibold">Linked</h3>
              <Link
                to={`/verifications/users/${record.previousSessionId}`}
                className="inline-flex rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-ink hover:bg-surface-muted"
              >
                Previous session {record.previousSessionId}
              </Link>
            </section>
          )}
        </div>
      </m.div>
    </aside>
  );
}
