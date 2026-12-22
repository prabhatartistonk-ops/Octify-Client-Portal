import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { downloadCsv } from "../../../lib/csv";
import { workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { useStorageStore } from "../../storage/stores/useStorageStore";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { STEP_LIBRARY } from "../../workflows/data/workflowsConfig";
import { useWorkflows } from "../../workflows/stores/useWorkflowsStore";
import { Section, Segmented } from "../../workflows/components/builder/parts";
import { DEMO_CONSENTS, DEMO_SECURITY_REPORTS } from "../data/securityDemo";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const KINDS = [
  { value: "consent", label: "Consent" },
  { value: "access", label: "Data access" },
  { value: "retention", label: "Retention" },
  { value: "deletion", label: "Deletion" },
  { value: "methods", label: "Verification methods" },
  { value: "reports", label: "Security reports" },
];

// Check versions per verification method. PROPOSAL: the real versions come from the verification service.
const METHOD_VERSIONS = {
  document: "4.3",
  ocr: "3.1",
  liveness: "2.6",
  face: "2.4",
  age: "1.2",
  device: "1.8",
  address: "1.5",
  government: "2.0",
};

// 14.2 Compliance records the client may open (PR-395, PR-388). Each list downloads as CSV.
export function ComplianceRecords() {
  const [kind, setKind] = useState("consent");
  const logs = useStorageStore((state) => state.logs);
  const requests = useStorageStore((state) => state.requests);
  const members = useTeamStore((state) => state.members);
  const workflows = useWorkflows();

  const table = useMemo(() => {
    const name = (id) => (id === "platform" ? "Octify" : (members.find((member) => member.id === id)?.name ?? id));
    if (kind === "consent")
      return [
        ["Session", "Reference", "Workspace", "Notice version", "Authorisation", "Purpose", "Time"],
        ...DEMO_CONSENTS.map((item) => [
          item.session,
          item.ref,
          workspaceName(item.workspace),
          item.notice,
          item.type,
          item.purpose,
          formatDateTime(item.at),
        ]),
      ];
    if (kind === "access")
      return [
        ["Time", "Who", "What", "File"],
        ...logs
          .filter((item) => item.type === "access")
          .map((item) => [formatDateTime(item.at), name(item.actor), item.text, item.ref ?? ""]),
      ];
    if (kind === "retention")
      return [
        ["Time", "By", "What happened"],
        ...logs
          .filter((item) => item.type === "deletion" && item.text.startsWith("Retention"))
          .map((item) => [formatDateTime(item.at), name(item.actor), item.text]),
      ];
    if (kind === "deletion")
      return [
        ["Request", "Customer", "Data", "Status", "Completed"],
        ...requests
          .filter((item) => item.type === "deletion")
          .map((item) => [
            item.id,
            item.subject,
            item.data.join(", "),
            item.status,
            item.completedAt ? formatDateTime(item.completedAt) : "",
          ]),
      ];
    if (kind === "methods")
      return [
        ["Workflow", "Version", "Checks and their versions"],
        ...workflows
          .filter((item) => item.status === "Published")
          .map((item) => [
            item.name,
            `v${item.versions?.at(-1)?.version ?? item.version ?? 1}`,
            item.config.steps
              .map(
                (step) =>
                  `${STEP_LIBRARY[step.key]?.label ?? step.key}${METHOD_VERSIONS[step.key] ? ` ${METHOD_VERSIONS[step.key]}` : ""}`,
              )
              .join(", "),
          ]),
      ];
    return [
      ["Period", "Sign-ins", "Blocked sign-ins", "Security alerts", "API key changes"],
      ...DEMO_SECURITY_REPORTS.map((item) => [item.period, item.signIns, item.blocked, item.alerts, item.keyChanges]),
    ];
  }, [kind, logs, requests, members, workflows]);

  return (
    <Section
      title="Compliance records"
      description="Records you can open and download for audits and regulators."
      action={
        <Button
          size="sm"
          variant="outline"
          disabled={table.length < 2}
          onClick={() => downloadCsv(`octify-${kind}-records.csv`, table)}
        >
          <Download className="size-4" aria-hidden="true" />
          Download CSV
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="-mx-1 scrollbar-none overflow-x-auto px-1">
          <Segmented label="Record type" group="compliance-kind" options={KINDS} value={kind} onChange={setKind} />
        </div>
        {table.length < 2 ? (
          <p className="py-8 text-center text-sm text-muted">No records of this kind yet.</p>
        ) : (
          <div className="-mx-5 -mb-4 overflow-x-auto border-t border-line">
            <Table className="w-full min-w-[640px] text-left text-sm">
              <THead className="text-xs text-muted">
                <Tr className="border-b border-line">
                  {table[0].map((head) => (
                    <Th key={head} scope="col" className="px-5 py-2.5 font-medium whitespace-nowrap">
                      {head}
                    </Th>
                  ))}
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {table.slice(1).map((row, index) => (
                  <Tr key={index}>
                    {row.map((cell, column) => (
                      <Td key={column} className="px-5 py-2.5 align-top text-ink-soft">
                        {kind === "deletion" && column === 3 ? (
                          <Badge tone={cell === "Completed" ? "success" : "neutral"}>{cell}</Badge>
                        ) : (
                          cell
                        )}
                      </Td>
                    ))}
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
        {kind === "access" && (
          <p className="text-xs text-muted">
            Every time someone in your team opens a document or image. Octify staff never appear here unless an approved
            exception was recorded.
          </p>
        )}
      </div>
    </Section>
  );
}
