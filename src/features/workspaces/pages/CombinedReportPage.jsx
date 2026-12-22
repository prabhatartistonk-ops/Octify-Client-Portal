import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { downloadCsv } from "../../../lib/csv";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { Download } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { DEMO_EVENTS } from "../../billing/data/billingDemo";
import { RankedBars } from "../../../components/charts/RankedBars";
import { KpiTile } from "../../../components/charts/KpiTile";
import { count, percent } from "../../reports/utils/reportData";
import { useStorageStore } from "../../storage/stores/useStorageStore";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { useRecords } from "../../verifications/hooks/useRecords";
import { FixedRules, Section, Segmented } from "../../workflows/components/builder/parts";
import { useWorkspaceAccess } from "../hooks/useWorkspaceAccess";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const DAY = 24 * 60 * 60 * 1000;

// 13.3 Organisation-level reporting (PR-033): every workspace the Admin can reach, side by side.
export default function CombinedReportPage() {
  const { workspaces } = useWorkspaceAccess();
  const records = useRecords();
  const members = useTeamStore((state) => state.members);
  const activity = useTeamStore((state) => state.activity);
  const approvals = useTeamStore((state) => state.approvals);
  const storagePending = useStorageStore((state) => state.pending);
  const [range, setRange] = useState("7");
  const [now] = useState(() => Date.now());

  const rows = useMemo(() => {
    const since = now - Number(range) * DAY;
    return workspaces
      .filter((item) => item.status !== "Archived")
      .map((workspace) => {
        const list = records.filter(
          (record) => record.workspace === workspace.id && new Date(record.createdAt).getTime() >= since,
        );
        const decided = count(list, (record) => ["approved", "rejected"].includes(record.status));
        const spend = DEMO_EVENTS.filter(
          (event) => event.workspace === workspace.id && new Date(event.at).getTime() >= since,
        ).reduce((sum, event) => sum + event.amount, 0);
        return {
          id: workspace.id,
          name: workspace.name,
          status: workspace.status,
          sessions: list.length,
          approval: percent(
            count(list, (record) => record.status === "approved"),
            decided,
          ),
          review: count(list, (record) => record.status === "review"),
          spend,
          people: members.filter(
            (member) =>
              member.status === "Active" && (member.role === "Admin" || member.workspaces.includes(workspace.id)),
          ).length,
        };
      });
  }, [workspaces, records, members, range, now]);

  const total = rows.reduce((sum, row) => sum + row.sessions, 0);
  const spend = rows.reduce((sum, row) => sum + row.spend, 0);
  const waiting = [...approvals, ...storagePending].filter((item) => item.status === "Waiting").length;
  const csv = [
    ["Workspace", "Status", "Sessions", "Approval rate %", "Waiting for review", "Spending (USD)", "Active people"],
    ...rows.map((row) => [row.name, row.status, row.sessions, row.approval, row.review, row.spend / 100, row.people]),
  ];
  const who = (id) => members.find((member) => member.id === id)?.name ?? "Octify";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Period"
          group="org-range"
          options={[
            { value: "7", label: "Last 7 days" },
            { value: "30", label: "Last 30 days" },
          ]}
          value={range}
          onChange={setRange}
        />
        <Button size="sm" variant="outline" onClick={() => downloadCsv("octify-workspaces-report.csv", csv)}>
          <Download className="size-4" aria-hidden="true" />
          Export CSV
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiTile label="Verification sessions" value={total} detail={`Across ${rows.length} workspaces`} />
        <KpiTile label="Spending" value={formatMoney(spend)} detail="Charged billing events" />
        <KpiTile
          label="Waiting for review"
          value={rows.reduce((sum, row) => sum + row.review, 0)}
          detail="Manual review queue"
        />
        <KpiTile label="Approvals waiting" value={waiting} detail="Sensitive changes for a second person" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Section title="Sessions by workspace">
          <RankedBars
            items={rows.map((row) => ({
              label: row.name,
              value: row.sessions,
              display: `${row.sessions} · ${percent(row.sessions, total)}%`,
            }))}
          />
        </Section>
        <Section title="Spending by workspace">
          <RankedBars items={rows.map((row) => ({ label: row.name, value: row.spend }))} format={formatMoney} />
        </Section>
      </div>

      <Section title="Workspace performance">
        <div className="-mx-5 -my-4 overflow-x-auto">
          <Table className="w-full min-w-[720px] text-left text-sm">
            <THead className="text-xs text-muted">
              <Tr className="border-b border-line">
                {csv[0].map((head, index) => (
                  <Th
                    key={head}
                    scope="col"
                    className={index === 0 ? "px-5 py-2.5 font-medium" : "px-3 py-2.5 text-right font-medium"}
                  >
                    {head.replace(" (USD)", "")}
                  </Th>
                ))}
              </Tr>
            </THead>
            <TBody className="divide-y divide-line">
              {rows.map((row) => (
                <Tr key={row.id}>
                  <Td className="px-5 py-2.5">
                    <Link to={`/workspaces/${row.id}`} className="font-medium text-ink hover:underline">
                      {row.name}
                    </Link>
                  </Td>
                  <Td className="px-3 py-2.5 text-right text-ink-soft">{row.status}</Td>
                  <Td className="px-3 py-2.5 text-right tabular-nums">{row.sessions}</Td>
                  <Td className="px-3 py-2.5 text-right tabular-nums">{row.approval}%</Td>
                  <Td className="px-3 py-2.5 text-right tabular-nums">{row.review}</Td>
                  <Td className="px-3 py-2.5 text-right tabular-nums">{formatMoney(row.spend)}</Td>
                  <Td className="px-5 py-2.5 text-right tabular-nums">{row.people}</Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      </Section>

      <Section
        title="Recent activity"
        description="Team, workspace and approval changes."
        action={
          <Link to="/team/activity" className="text-sm font-semibold text-brand-fg hover:underline">
            All activity
          </Link>
        }
      >
        <ol className="-my-1 flex flex-col divide-y divide-line">
          {activity.slice(0, 6).map((item) => (
            <li key={item.id} className="flex flex-wrap gap-x-4 gap-y-0.5 py-2.5 text-sm">
              <time dateTime={item.at} className="w-36 shrink-0 text-xs text-muted tabular-nums">
                {formatDateTime(item.at)}
              </time>
              <span className="min-w-0 flex-1 text-ink-soft">
                <span className="font-medium text-ink">{who(item.actor)}</span> · {item.text}
              </span>
            </li>
          ))}
        </ol>
      </Section>

      <FixedRules
        title="How these numbers are counted"
        items={[
          "Only workspaces you can reach are included. Archived workspaces are left out.",
          "Sessions and approval rate use the same records as Verifications. Approval rate is approved ÷ (approved + rejected).",
          "Spending is charged billing events, the same as Billing events for the same period.",
        ]}
      />
    </div>
  );
}
