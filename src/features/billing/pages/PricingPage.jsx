import { useState } from "react";
import { Calculator, CheckCircle2 } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { Select } from "../../../components/ui/Select";
import { formatDate, formatMoney } from "../../../lib/formatters";
import { FixedRules, NumberField, Section } from "../../workflows/components/builder/parts";
import { SERVICES } from "../../verifications/data/verificationsConfig";
import { useStartableWorkflows } from "../../workflows/stores/useWorkflowsStore";
import { NEGATIVE_LIMIT, PRICE_LIST, PRICING_MODELS } from "../data/billingConfig";
import { DEMO_PLAN, KYB_SERVICE, SERVICE_CATALOGUE } from "../data/billingDemo";
import { MeterBar } from "../../../components/charts/MeterBar";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

/*
  12.1 Plan and pricing (PR-293 to PR-299): the current plan, every pricing model, the service catalogue and a
  cost estimate for a workflow. Prices are set by Octify; this screen only shows them.
*/
export default function PricingPage() {
  const workflows = [...useStartableWorkflows("kyc"), ...useStartableWorkflows("kyb")].filter(
    (item) => item.status === "Published",
  );
  const [workflow, setWorkflow] = useState(workflows[0]?.id ?? "");
  const [sessions, setSessions] = useState(100);
  const chosen = workflows.find((item) => item.id === workflow);
  const lines = chosen
    ? chosen.steps.map((step) =>
        step === "kyb"
          ? { label: KYB_SERVICE.label, price: KYB_SERVICE.price }
          : { label: SERVICES[step]?.label ?? step, price: SERVICES[step]?.price ?? 0 },
      )
    : [];
  const perSession = lines.reduce((sum, line) => sum + line.price, 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Section
          title="Your plan"
          action={
            <Badge tone="success" dot>
              {DEMO_PLAN.status}
            </Badge>
          }
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-2xl font-semibold text-ink">{DEMO_PLAN.name}</p>
              <p className="text-sm text-muted">
                Monthly subscription · {formatMoney(DEMO_PLAN.fee)} a month, paid from the wallet
              </p>
            </div>
            <p className="text-sm text-ink-soft">
              Renews {formatDate(DEMO_PLAN.renewsAt)} · cycle started {formatDate(DEMO_PLAN.cycleStart)}
            </p>
          </div>
          <div className="mt-5">
            <div className="flex justify-between text-sm">
              <span className="text-ink">Included verifications used</span>
              <span className="font-medium text-ink tabular-nums">
                {DEMO_PLAN.used.toLocaleString("en-US")} of {DEMO_PLAN.included.toLocaleString("en-US")}
              </span>
            </div>
            <MeterBar
              className="mt-2"
              label="Plan checks used"
              value={DEMO_PLAN.used}
              max={DEMO_PLAN.included}
              warnAt={0.85}
            />
            <p className="mt-2 text-xs text-muted">{DEMO_PLAN.extra}</p>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-muted">Included services</p>
              <ul className="mt-1.5 flex flex-col gap-1 text-sm text-ink-soft">
                {DEMO_PLAN.services.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-success" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-sm">
              <p className="text-xs font-semibold text-muted">Discount</p>
              <p className="mt-1.5 text-ink">{DEMO_PLAN.discount.label}</p>
              <p className="text-ink-soft">{DEMO_PLAN.discount.text}</p>
              <p className="mt-3 text-xs text-muted">
                Discounts change prices only. The {formatMoney(NEGATIVE_LIMIT)} wallet limit stays the same.
              </p>
            </div>
          </div>
        </Section>

        <Section title="Estimate a workflow's cost" description="Before you send it to customers.">
          <div className="flex flex-col gap-4">
            <Select
              label="Workflow"
              options={workflows.map((item) => ({ value: item.id, label: item.name }))}
              value={workflow}
              onChange={setWorkflow}
            />
            <NumberField
              label="Sessions"
              min={1}
              max={100000}
              value={sessions}
              onChange={(value) => setSessions(value ?? 0)}
            />
            <ul className="flex flex-col gap-1 text-sm">
              {lines.map((line) => (
                <li key={line.label} className="flex justify-between gap-3">
                  <span className="text-ink-soft">{line.label}</span>
                  <span className="tabular-nums">{line.price ? formatMoney(line.price) : "Included"}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-xl bg-surface-muted/60 p-3.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted">Per session</span>
                <span className="font-medium tabular-nums">{formatMoney(perSession)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Calculator className="size-4 text-muted" aria-hidden="true" />
                  {(sessions || 0).toLocaleString("en-US")} sessions
                </span>
                <span className="text-xl font-semibold text-ink tabular-nums">
                  {formatMoney(perSession * (sessions || 0))}
                </span>
              </div>
            </div>
            <p className="text-xs text-muted">
              An estimate at {PRICE_LIST.version} prices before tax and discounts. Conditional steps, resubmissions and
              manual reviews can add charges; retries within the limit are free.
            </p>
          </div>
        </Section>
      </div>

      <Section
        title="Service catalogue"
        description={`${PRICE_LIST.version}, in force since ${formatDate(PRICE_LIST.since)}. Prices per check.`}
      >
        <div className="-mx-5 -my-4 overflow-x-auto">
          <Table className="w-full min-w-[860px] text-left text-sm">
            <THead className="text-xs text-muted">
              <Tr className="border-b border-line">
                <Th scope="col" className="px-5 py-2.5 font-medium">
                  Service
                </Th>
                <Th scope="col" className="px-3 py-2.5 font-medium">
                  Countries
                </Th>
                <Th scope="col" className="px-3 py-2.5 font-medium">
                  Billing
                </Th>
                <Th scope="col" className="px-3 py-2.5 text-right font-medium">
                  Price
                </Th>
                <Th scope="col" className="px-5 py-2.5 font-medium">
                  Status
                </Th>
              </Tr>
            </THead>
            <TBody className="divide-y divide-line">
              {[
                ...SERVICE_CATALOGUE,
                {
                  key: "kyb",
                  label: KYB_SERVICE.label,
                  text: "Company, owners and representatives",
                  countries: "All accepted countries",
                  conditions: "Charged per business case",
                  price: KYB_SERVICE.price,
                  status: "Available",
                },
              ].map((item) => (
                <Tr key={item.key}>
                  <Td className="px-5 py-2.5">
                    <span className="block font-medium text-ink">{item.label}</span>
                    <span className="block text-xs text-muted">{item.text}</span>
                  </Td>
                  <Td className="px-3 py-2.5 text-ink-soft">{item.countries}</Td>
                  <Td className="px-3 py-2.5 text-ink-soft">{item.conditions}</Td>
                  <Td className="px-3 py-2.5 text-right font-medium text-ink tabular-nums">
                    {item.price ? formatMoney(item.price) : "Free"}
                  </Td>
                  <Td className="px-5 py-2.5">
                    <Badge tone={item.status === "Available" ? "success" : "warning"}>{item.status}</Badge>
                  </Td>
                </Tr>
              ))}
            </TBody>
          </Table>
        </div>
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Pricing models" description="Octify sets the model with you. Every one of them is prepaid.">
          <ul className="flex flex-col gap-2.5">
            {PRICING_MODELS.map((model) => (
              <li key={model.id} className="flex items-start justify-between gap-3 text-sm">
                <span>
                  <span className="block font-medium text-ink">{model.label}</span>
                  <span className="block text-muted">{model.text}</span>
                </span>
                {model.id === DEMO_PLAN.model && <Badge tone="brand">Your plan</Badge>}
              </li>
            ))}
          </ul>
        </Section>
        <FixedRules
          title="Good to know"
          items={[
            "Prices and plans are managed by Octify. Ask your account manager to change them",
            "Past charges keep the price list that applied when they were billed",
            "Enterprise rates and volume discounts don't change the wallet limit",
            "Plan limits are enforced; usage above them is charged at price list rates",
          ]}
        />
      </div>
    </div>
  );
}
