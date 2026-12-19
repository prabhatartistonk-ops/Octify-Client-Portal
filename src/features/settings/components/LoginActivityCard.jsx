import { TriangleAlert } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Card, CardHeader } from "../../../components/ui/Card";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { DEMO_LOGIN_ACTIVITY } from "../data/settingsDemo";

const RESULT_BADGES = {
  success: { tone: "success", label: "Success" },
  failed: { tone: "warning", label: "Failed" },
  blocked: { tone: "danger", label: "Blocked" },
};

// Recent sign-in activity. Unusual sign-ins are highlighted (PR-018).
export function LoginActivityCard() {
  return (
    <Card>
      <CardHeader title="Login activity" description="Recent sign-in attempts on your account." />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-xs text-muted">
            <tr className="border-b border-line">
              <th scope="col" className="px-6 py-3 font-medium">
                Date and time
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Result
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Device
              </th>
              <th scope="col" className="px-6 py-3 font-medium">
                Location
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {DEMO_LOGIN_ACTIVITY.map((entry) => {
              const badge = RESULT_BADGES[entry.result];
              return (
                <tr key={entry.id} className={cn(entry.suspicious && "bg-danger-soft/50")}>
                  <td className="px-6 py-3.5 whitespace-nowrap">{formatDateTime(entry.at)}</td>
                  <td className="px-6 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={badge.tone}>{badge.label}</Badge>
                      {entry.suspicious && (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-danger">
                          <TriangleAlert className="size-3.5" aria-hidden="true" />
                          Unusual sign-in
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-3.5 text-ink-soft">{entry.device}</td>
                  <td className="px-6 py-3.5 text-ink-soft">{entry.location}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
