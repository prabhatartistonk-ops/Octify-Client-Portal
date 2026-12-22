import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FlaskConical, PencilLine, RefreshCw, Webhook } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { EmptyView } from "../../../components/ui/StatusViews";
import { memberName, workspaceName } from "../../../lib/demoData";
import { formatDateTime } from "../../../lib/formatters";
import { Section } from "../../workflows/components/builder/parts";
import { CodeBlock, EnvBadge } from "../components/DevParts";
import { useEndpointDialogs } from "../components/EndpointDialogs";
import { WEBHOOK_EVENTS } from "../data/devConfig";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { deliveryRate } from "../utils/dev";
import { DeliveriesList } from "../components/DeliveriesList";

const VERIFY_CODE = `import { Octify } from "@octify/node";

const octify = new Octify({ apiKey: process.env.OCTIFY_API_KEY });

app.post("/octify", express.raw({ type: "application/json" }), (req, res) => {
  // Throws if the signature is wrong or the event is older than 5 minutes
  const event = octify.webhooks.verify(
    req.body,
    req.headers["octify-signature"],
    process.env.OCTIFY_SIGNING_SECRET,
  );
  // Same event ID twice means a retry or a replay: handle it once
  res.sendStatus(200);
});`;

// One webhook endpoint: settings, events, signing secret, and its deliveries (PR-231 to PR-240).
export default function EndpointDetailPage() {
  const { endpointId } = useParams();
  const navigate = useNavigate();
  const { canManage } = useDevContext();
  const endpoint = useDevStore((state) => state.endpoints.find((item) => item.id === endpointId));
  const deliveries = useDevStore((state) => state.deliveries);
  const { open, modals } = useEndpointDialogs({ onDeleted: () => navigate("/developers/webhooks") });

  if (!endpoint)
    return (
      <EmptyView
        icon={Webhook}
        title="Endpoint not found"
        text="It may have been deleted."
        action={
          <Link to="/developers/webhooks" className="text-sm font-semibold text-brand-fg hover:underline">
            Back to webhooks
          </Link>
        }
      />
    );

  const rate = deliveryRate(deliveries, endpoint.id);
  const groups = [...new Set(WEBHOOK_EVENTS.map((event) => event.group))];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link to="/developers/webhooks" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Webhooks
        </Link>
        <div className="mt-2 flex flex-wrap items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="flex flex-wrap items-center gap-2.5 text-xl font-semibold text-ink">
              {endpoint.name}
              {endpoint.status === "Active" ? (
                <Badge tone="success" dot>
                  Active
                </Badge>
              ) : (
                <Badge dot>Off</Badge>
              )}
              <EnvBadge environment={endpoint.environment} />
            </h2>
            <p className="mt-1 font-mono text-sm break-all text-muted">{endpoint.url}</p>
          </div>
          {canManage && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => open({ type: "test", endpoint })}>
                <FlaskConical className="size-4" aria-hidden="true" />
                Send test
              </Button>
              <Button size="sm" variant="outline" onClick={() => open({ type: "form", endpoint })}>
                <PencilLine className="size-4" aria-hidden="true" />
                Edit
              </Button>
              <Button size="sm" variant="ghost" onClick={() => open({ type: "delete", endpoint })}>
                Delete
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <h3 className="mb-3 font-semibold text-ink">Deliveries</h3>
            <DeliveriesList endpointId={endpoint.id} />
          </div>
          <Section
            title="Check the signature"
            description="Example with the Node.js SDK. Every backend SDK has the same helper."
          >
            <CodeBlock label="Node.js" code={VERIFY_CODE} />
          </Section>
        </div>
        <div className="flex flex-col gap-5">
          <Section title="Details">
            <dl className="-my-2 divide-y divide-line text-sm">
              {[
                ["Workspace", workspaceName(endpoint.workspace)],
                ["Delivered in last 24 h", rate == null ? "No deliveries" : `${rate}%`],
                [
                  "Created",
                  `${formatDateTime(endpoint.createdAt)} by ${memberName(endpoint.createdBy) ?? "your team"}`,
                ],
              ].map(([label, value]) => (
                <div key={label} className="py-2">
                  <dt className="text-xs text-muted">{label}</dt>
                  <dd className="mt-0.5 text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Section>
          <Section
            title="Signing secret"
            action={
              canManage && (
                <Button size="sm" variant="outline" onClick={() => open({ type: "rotate", endpoint })}>
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Rotate
                </Button>
              )
            }
          >
            <p className="font-mono text-sm text-ink">whsec_••••••••{endpoint.secretLast4}</p>
            <p className="mt-1 text-xs text-muted">
              Last rotated {formatDateTime(endpoint.secretRotatedAt)}. It's shown only when made; rotate if it's lost.
            </p>
          </Section>
          <Section title={`Events (${endpoint.events.length})`}>
            <div className="flex flex-col gap-3">
              {groups.map((group) => {
                const items = WEBHOOK_EVENTS.filter(
                  (event) => event.group === group && endpoint.events.includes(event.id),
                );
                if (!items.length) return null;
                return (
                  <div key={group}>
                    <p className="text-xs font-semibold text-muted">{group}</p>
                    <ul className="mt-1 flex flex-col gap-1">
                      {items.map((event) => (
                        <li key={event.id} className="flex items-center justify-between gap-2 text-sm">
                          <span className="text-ink">{event.label}</span>
                          <span className="font-mono text-[11px] text-muted">{event.id}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>
      </div>
      {modals}
    </div>
  );
}
