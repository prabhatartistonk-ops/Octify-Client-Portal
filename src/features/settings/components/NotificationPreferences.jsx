import { Check, Lock, Minus, RotateCw } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Card, CardHeader } from "../../../components/ui/Card";
import { formatDateTime } from "../../../lib/formatters";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { CATEGORIES, CHANNELS, DELIVERY_RETRIES, DELIVERY_STATUSES } from "../../notifications/data/notificationConfig";
import { useNotificationStore } from "../../notifications/stores/useNotificationStore";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const LOCKED = ["inApp", "email"];

// Notification preferences per category and channel (PR-333, PR-334). Mandatory ones stay on.
export function NotificationPreferences() {
  const role = useAuthStore((state) => state.user?.role);
  const preferences = useNotificationStore((state) => state.preferences);
  const setPreference = useNotificationStore((state) => state.setPreference);
  const categories = Object.entries(CATEGORIES).filter(([, item]) => item.roles.includes(role));
  return (
    <Card>
      <CardHeader
        title="What you're told about, and where"
        description="Only categories your role receives are listed. Security alerts and legal account notices can't be turned off."
      />
      <div className="overflow-x-auto">
        <Table className="w-full min-w-[560px] text-left text-sm">
          <THead className="text-xs text-muted">
            <Tr className="border-b border-line">
              <Th scope="col" className="py-3 pr-3 pl-6 font-medium">
                Category
              </Th>
              {Object.entries(CHANNELS).map(([key, label]) => (
                <Th key={key} scope="col" className="px-3 py-3 text-center font-medium">
                  {label}
                </Th>
              ))}
            </Tr>
          </THead>
          <TBody className="divide-y divide-line">
            {categories.map(([key, item]) => (
              <Tr key={key}>
                <Th scope="row" className="py-3 pr-3 pl-6 font-normal text-ink">
                  {item.label}
                  {item.mandatory && (
                    <span className="ml-2 inline-flex items-center gap-1 text-xs text-muted">
                      <Lock className="size-3" aria-hidden="true" />
                      Required
                    </span>
                  )}
                </Th>
                {Object.keys(CHANNELS).map((channel) => {
                  const available = item.channels.includes(channel);
                  const locked = item.mandatory && LOCKED.includes(channel);
                  const on = locked || Boolean(preferences[key]?.[channel]);
                  return (
                    <Td key={channel} className="px-3 py-3 text-center">
                      {!available ? (
                        <Minus className="mx-auto size-4 text-line-strong" aria-label="Not available" />
                      ) : locked ? (
                        <Check className="mx-auto size-4 text-muted" aria-label="Always on" />
                      ) : (
                        <input
                          type="checkbox"
                          aria-label={`${item.label} by ${CHANNELS[channel]}`}
                          checked={on}
                          onChange={(event) => setPreference(key, channel, event.target.checked)}
                          className="size-4 cursor-pointer accent-brand"
                        />
                      )}
                    </Td>
                  );
                })}
              </Tr>
            ))}
          </TBody>
        </Table>
      </div>
      <p className="border-t border-line px-6 py-3 text-xs text-muted">
        SMS goes to your verified phone. Webhook notifications go to the endpoints set in Developer Tools. Octify writes
        every notification and never includes customer documents or full personal details.
      </p>
    </Card>
  );
}

// Recent email and SMS deliveries (PR-336): failed ones are retried, and can be sent again.
export function DeliveryHistory() {
  const deliveries = useNotificationStore((state) => state.deliveries);
  const items = useNotificationStore((state) => state.items);
  const retryDelivery = useNotificationStore((state) => state.retryDelivery);
  return (
    <Card>
      <CardHeader
        title="Recent deliveries"
        description={`Emails and SMS sent to you. Failed ones are tried ${DELIVERY_RETRIES} times.`}
      />
      <ul className="divide-y divide-line">
        {deliveries.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-6 py-3 text-sm">
            <span className="w-14 text-xs font-medium text-muted uppercase">{item.channel}</span>
            <span className="min-w-0 flex-1 basis-56">
              <span className="block truncate text-ink">
                {items.find((note) => note.id === item.notification)?.title ?? "Notification"}
              </span>
              <span className="block text-xs text-muted">
                {item.to} · {formatDateTime(item.at)} · {item.attempts} {item.attempts === 1 ? "try" : "tries"}
                {item.error && ` · ${item.error}`}
              </span>
            </span>
            <Badge tone={DELIVERY_STATUSES[item.status]}>{item.status}</Badge>
            {item.status === "Failed" && (
              <Button size="sm" variant="outline" onClick={() => retryDelivery(item.id)}>
                <RotateCw className="size-3.5" aria-hidden="true" />
                Send again
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
