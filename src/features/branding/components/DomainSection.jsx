import { useState } from "react";
import { CircleCheck, Circle, LoaderCircle } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { CopyButton } from "../../developers/components/DevParts";
import { Section } from "../../workflows/components/builder/parts";
import { DOMAIN_ELIGIBLE, DOMAIN_STATUSES } from "../data/brandingConfig";
import { useBrandingStore } from "../stores/useBrandingStore";
import { dnsRecords, hostError } from "../utils/branding";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const STEPS = [
  { key: "pending", label: "Add the DNS records" },
  { key: "ownership", label: "Ownership confirmed" },
  { key: "ready", label: "Secure connection ready" },
  { key: "active", label: "Switched on" },
];

// 13.7 Custom verification domain (PR-289): ownership and a secure connection are checked before it goes live.
export function DomainSection({ canEdit, userId }) {
  const domain = useBrandingStore((state) => state.domain);
  const addDomain = useBrandingStore((state) => state.addDomain);
  const checkDomain = useBrandingStore((state) => state.checkDomain);
  const activateDomain = useBrandingStore((state) => state.activateDomain);
  const removeDomain = useBrandingStore((state) => state.removeDomain);
  const [host, setHost] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [checking, setChecking] = useState(false);
  const [removing, setRemoving] = useState(false);
  const error = hostError(host);
  const step = domain ? STEPS.findIndex((item) => item.key === domain.status) : -1;

  function check() {
    setChecking(true);
    setTimeout(() => {
      checkDomain();
      setChecking(false);
    }, 1200);
  }

  return (
    <Section
      title="Verification domain"
      description="Customers see your own address, like verify.yourcompany.com, instead of an Octify one."
      action={
        domain && <Badge tone={DOMAIN_STATUSES[domain.status].tone}>{DOMAIN_STATUSES[domain.status].label}</Badge>
      }
    >
      {!DOMAIN_ELIGIBLE ? (
        <p className="text-sm text-muted">Custom domains aren't included in your plan.</p>
      ) : !domain ? (
        canEdit ? (
          <form
            noValidate
            className="flex flex-wrap items-start gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
              if (!error) addDomain(host.trim().toLowerCase(), userId);
            }}
          >
            <div className="min-w-60 flex-1">
              <Input
                label="Address"
                value={host}
                onChange={(event) => setHost(event.target.value)}
                placeholder="verify.yourcompany.com"
                error={submitted ? error : ""}
                autoComplete="off"
              />
            </div>
            <Button type="submit" className="sm:mt-7">
              Add domain
            </Button>
          </form>
        ) : (
          <p className="text-sm text-muted">No custom domain. Customers use verify.octify.io.</p>
        )
      ) : (
        <div className="flex flex-col gap-5">
          <p className="font-mono text-sm break-all text-ink">{domain.host}</p>
          <ol className="grid gap-2 sm:grid-cols-4">
            {STEPS.map((item, index) => (
              <li
                key={item.key}
                className={cn("flex items-center gap-2 text-xs", index <= step ? "text-ink" : "text-muted")}
              >
                {index < step || domain.status === "active" ? (
                  <CircleCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
                ) : index === step && checking ? (
                  <LoaderCircle className="size-4 shrink-0 animate-spin text-brand-fg" aria-hidden="true" />
                ) : (
                  <Circle
                    className={cn("size-4 shrink-0", index === step ? "text-brand-fg" : "text-line-strong")}
                    aria-hidden="true"
                  />
                )}
                {item.label}
              </li>
            ))}
          </ol>

          {domain.status === "pending" && (
            <div>
              <p className="text-sm text-ink-soft">
                Add these records where your domain's DNS is managed, then check. Changes can take up to an hour to
                show.
              </p>
              <div className="mt-3 overflow-x-auto rounded-xl border border-line">
                <Table className="w-full min-w-[560px] text-left text-xs">
                  <THead className="text-muted">
                    <Tr className="border-b border-line">
                      <Th scope="col" className="px-3 py-2 font-medium">
                        Type
                      </Th>
                      <Th scope="col" className="px-3 py-2 font-medium">
                        Name
                      </Th>
                      <Th scope="col" className="px-3 py-2 font-medium">
                        Value
                      </Th>
                    </Tr>
                  </THead>
                  <TBody className="divide-y divide-line">
                    {dnsRecords(domain).map((record) => (
                      <Tr key={record.type}>
                        <Td className="px-3 py-2.5 font-semibold">{record.type}</Td>
                        <Td className="px-3 py-2.5">
                          <span className="flex items-center gap-1 font-mono break-all">
                            {record.name}
                            <CopyButton value={record.name} label={`Copy ${record.type} name`} />
                          </span>
                        </Td>
                        <Td className="px-3 py-2.5">
                          <span className="flex items-center gap-1 font-mono break-all">
                            {record.value}
                            <CopyButton value={record.value} label={`Copy ${record.type} value`} />
                          </span>
                          <span className="text-muted">{record.purpose}</span>
                        </Td>
                      </Tr>
                    ))}
                  </TBody>
                </Table>
              </div>
            </div>
          )}
          {domain.status === "ownership" && (
            <Alert tone="info">
              We found your records. A security certificate is being set up for {domain.host}. Check again in a few
              minutes.
            </Alert>
          )}
          {domain.status === "ready" && (
            <Alert tone="success">
              Everything checks out. Switch it on to start sending customers to {domain.host}. Links already sent keep
              working.
            </Alert>
          )}
          {domain.status === "active" && <Alert tone="success">New verification links use {domain.host}.</Alert>}
          {domain.checkedAt && domain.status !== "active" && (
            <p className="-mt-2 text-xs text-muted">Last checked {formatDateTime(domain.checkedAt)}</p>
          )}

          {canEdit && (
            <div className="flex flex-wrap gap-2">
              {["pending", "ownership"].includes(domain.status) && (
                <Button size="sm" loading={checking} onClick={check}>
                  {domain.status === "pending" ? "Check records" : "Check again"}
                </Button>
              )}
              {domain.status === "ready" && (
                <Button size="sm" onClick={() => activateDomain(userId)}>
                  Switch on
                </Button>
              )}
              <Button size="sm" variant="ghost" className="text-danger" onClick={() => setRemoving(domain.host)}>
                Remove domain
              </Button>
            </div>
          )}
        </div>
      )}
      <AnimatePresence>
        {removing && (
          <Modal
            title="Remove this domain?"
            description={removing}
            size="sm"
            onClose={() => setRemoving(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setRemoving(false)}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    removeDomain(userId);
                    setRemoving(false);
                    setHost("");
                    setSubmitted(false);
                  }}
                >
                  Remove
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">
              New links go back to verify.octify.io. Links already sent with this address keep working for 30 days.
            </p>
          </Modal>
        )}
      </AnimatePresence>
    </Section>
  );
}
