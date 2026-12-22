import { TriangleAlert } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Card, CardHeader } from "../../../components/ui/Card";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { DEMO_LOGIN_ACTIVITY } from "../data/settingsDemo";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const RESULT_BADGES = {
  success: { tone: "success", label: "Success" },
  failed: { tone: "warning", label: "Failed" },
  blocked: { tone: "danger", label: "Blocked" },
};

export function LoginActivityCard() {
  return (
    <Card>
      <CardHeader title="Login activity" description="Recent sign-in attempts on your account." />
      <div className="overflow-x-auto">
        <Table className="w-full min-w-[560px] text-left text-sm">
          <THead className="text-xs text-muted">
            <Tr className="border-b border-line">
              <Th scope="col" className="px-6 py-3 font-medium">
                Date and time
              </Th>
              <Th scope="col" className="px-6 py-3 font-medium">
                Result
              </Th>
              <Th scope="col" className="px-6 py-3 font-medium">
                Device
              </Th>
              <Th scope="col" className="px-6 py-3 font-medium">
                Location
              </Th>
            </Tr>
          </THead>
          <TBody className="divide-y divide-line">
            {DEMO_LOGIN_ACTIVITY.map((entry) => {
              const badge = RESULT_BADGES[entry.result];
              return (
                <Tr key={entry.id} className={cn(entry.suspicious && "bg-danger-soft/50")}>
                  <Td className="px-6 py-3.5 whitespace-nowrap">{formatDateTime(entry.at)}</Td>
                  <Td className="px-6 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={badge.tone}>{badge.label}</Badge>
                      {entry.suspicious && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-danger">
                          <TriangleAlert className="size-3.5" aria-hidden="true" />
                          Unusual sign-in
                        </span>
                      )}
                    </div>
                  </Td>
                  <Td className="px-6 py-3.5 text-ink-soft">{entry.device}</Td>
                  <Td className="px-6 py-3.5 text-ink-soft">{entry.location}</Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      </div>
    </Card>
  );
}
