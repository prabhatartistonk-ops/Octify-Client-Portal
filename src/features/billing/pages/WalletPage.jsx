import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Wallet } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { DEMO_WORKSPACES } from "../../../lib/demoData";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { FixedRules, Section, Switch } from "../../workflows/components/builder/parts";
import { TopUpModal } from "../components/TopUpModal";
import { CURRENCIES, NEGATIVE_LIMIT, TRANSACTION_TYPES } from "../data/billingConfig";
import { useBillingContext } from "../hooks/useBillingContext";
import { useWalletStore } from "../stores/useWalletStore";
import { walletState } from "../utils/access";

const dollars = (cents) => (cents == null ? "" : String(cents / 100));
const cents = (text) => (text === "" ? null : Math.round(Number(text) * 100));

/*
  12.2 Wallet overview (PR-300, PR-301, PR-306 to PR-309, PR-314, PR-322): balances, what happens when funds
  run low, alerts, automatic top-up and spending limits.
*/
export default function WalletPage() {
  const { canManage } = useBillingContext();
  const available = useWalletStore((state) => state.available);
  const reserved = useWalletStore((state) => state.reserved);
  const settings = useWalletStore((state) => state.settings);
  const payments = useWalletStore((state) => state.payments);
  const transactions = useWalletStore((state) => state.transactions);
  const saveSettings = useWalletStore((state) => state.saveSettings);
  const [dialog, setDialog] = useState(null);
  const state = walletState(available, settings, NEGATIVE_LIMIT);
  const pending = payments.filter((item) => ["Pending", "Processing"].includes(item.status));

  return (
    <div className="flex flex-col gap-5">
      {state.id === "low" && (
        <Alert
          tone="warning"
          title="Balance is below your alert level"
          action={
            canManage && (
              <Button size="sm" onClick={() => setDialog("topup")}>
                Add funds
              </Button>
            )
          }
        >
          {formatMoney(available)} left; your alert is at {formatMoney(settings.lowBalanceAlert)}. New sessions stop
          when the balance can't cover them.
        </Alert>
      )}
      {state.id === "negative" && (
        <Alert tone="danger" title="New sessions are blocked">
          The balance can't cover new chargeable sessions. Sessions already in progress can continue down to{" "}
          {formatMoney(NEGATIVE_LIMIT)}. Add funds to start new ones.
        </Alert>
      )}
      {state.id === "paused" && (
        <Alert tone="danger" title="Checks are paused">
          The wallet reached {formatMoney(NEGATIVE_LIMIT)}. Add funds: they cover the shortfall first, then paused
          checks continue on their own.
        </Alert>
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <section className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex flex-wrap items-start gap-4">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand-fg">
                <Wallet className="size-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-2 text-sm text-muted">
                  Available balance
                  <Badge tone={state.tone} dot>
                    {state.label}
                  </Badge>
                </p>
                <p
                  className={cn(
                    "mt-1 text-4xl font-semibold tracking-tight tabular-nums",
                    available < 0 ? "text-danger" : "text-ink",
                  )}
                >
                  {formatMoney(available)}
                </p>
                <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-muted">Held for sessions</dt>
                    <dd className="font-medium text-ink tabular-nums">{formatMoney(reserved)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Total balance</dt>
                    <dd className="font-medium text-ink tabular-nums">{formatMoney(available + reserved)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Currency</dt>
                    <dd className="font-medium text-ink">USD</dd>
                  </div>
                  {pending.length > 0 && (
                    <div>
                      <dt className="text-xs text-muted">Payments not confirmed yet</dt>
                      <dd className="font-medium text-ink tabular-nums">
                        {formatMoney(pending.reduce((sum, item) => sum + item.amount, 0))}{" "}
                        <span className="font-normal text-muted">(not counted)</span>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
              {canManage && (
                <Button onClick={() => setDialog("topup")}>
                  <Plus className="size-4" aria-hidden="true" />
                  Add funds
                </Button>
              )}
            </div>
          </section>

          <Section title="When funds run low" description="The same rules apply on every plan, enterprise included.">
            <ol className="flex flex-col gap-3">
              {[
                [
                  "Before a session starts",
                  "Octify holds the funds it needs. Unused holds are released when the session ends.",
                ],
                [
                  "Not enough funds",
                  "New chargeable sessions are blocked and you're asked to top up. New sessions never use the overdraft.",
                ],
                [
                  `Down to ${formatMoney(NEGATIVE_LIMIT)}`,
                  "Only sessions already in progress can keep going below zero, and only once per wallet across all of them.",
                ],
                [
                  "At the limit",
                  "Checks pause before a charge would go past the limit. The screen says how to resume.",
                ],
                [
                  "After a top-up",
                  "Confirmed funds cover the shortfall first. Paused checks continue once the balance covers the next charge.",
                ],
              ].map(([title, text], index) => (
                <li key={title} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-ink-soft">
                    {index + 1}
                  </span>
                  <span className="text-sm">
                    <span className="font-medium text-ink">{title}.</span> <span className="text-ink-soft">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Section>

          <Section
            title="Recent transactions"
            action={
              <Link to="/billing/transactions" className="text-sm font-semibold text-brand-fg hover:underline">
                All transactions
              </Link>
            }
          >
            <ul className="-my-2 divide-y divide-line">
              {transactions.slice(0, 6).map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="block text-ink">{TRANSACTION_TYPES[item.type]}</span>
                    <span className="block truncate text-xs text-muted">
                      {item.text} · {formatDateTime(item.at)}
                    </span>
                  </span>
                  <span className={cn("font-medium tabular-nums", item.amount > 0 ? "text-success" : "text-ink")}>
                    {item.amount > 0 ? "+" : ""}
                    {formatMoney(item.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div className="flex flex-col gap-5">
          <Section
            title="Low balance alert"
            action={
              canManage && (
                <Button size="sm" variant="ghost" onClick={() => setDialog("alert")}>
                  Change
                </Button>
              )
            }
          >
            <p className="text-2xl font-semibold text-ink tabular-nums">{formatMoney(settings.lowBalanceAlert)}</p>
            <p className="mt-1 text-xs text-muted">
              Below this you get a Dashboard alert, a notification and the wallet.low_balance webhook.
            </p>
          </Section>
          <Section
            title="Automatic top-up"
            action={
              canManage && (
                <Button size="sm" variant="ghost" onClick={() => setDialog("auto")}>
                  {settings.autoTopUp.enabled ? "Change" : "Set up"}
                </Button>
              )
            }
          >
            {settings.autoTopUp.enabled ? (
              <p className="text-sm text-ink-soft">
                Adds {formatMoney(settings.autoTopUp.amount)} with {settings.autoTopUp.method} when the balance falls
                below {formatMoney(settings.autoTopUp.below)}, up to {formatMoney(settings.autoTopUp.monthlyCap)} a
                month.
              </p>
            ) : (
              <p className="text-sm text-muted">
                Off. Turn it on to top up from a saved payment method when the balance runs low.
              </p>
            )}
          </Section>
          <Section
            title="Spending limits"
            action={
              canManage && (
                <Button size="sm" variant="ghost" onClick={() => setDialog("limits")}>
                  Change
                </Button>
              )
            }
          >
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink">Whole company, per month</dt>
                <dd className="font-medium tabular-nums">
                  {settings.spendingLimit.monthly ? formatMoney(settings.spendingLimit.monthly) : "No limit"}
                </dd>
              </div>
              {DEMO_WORKSPACES.map((item) => (
                <div key={item.id} className="flex justify-between gap-3">
                  <dt className="text-ink-soft">{item.name}</dt>
                  <dd className="tabular-nums text-ink-soft">
                    {settings.spendingLimit.perWorkspace[item.id]
                      ? formatMoney(settings.spendingLimit.perWorkspace[item.id])
                      : "No limit"}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-muted">
              At a limit, new chargeable sessions stop until next month or until you raise it.
            </p>
          </Section>
          <Section title="Wallet currency" description="Balances, charges and invoices use this currency.">
            <ul className="flex flex-col gap-2 text-sm">
              {CURRENCIES.map((item) => (
                <li key={item.code} className="flex items-center gap-3">
                  <span className="w-10 font-mono text-xs text-muted">{item.code}</span>
                  <span className={cn("flex-1", item.status === "Active" ? "text-ink" : "text-muted")}>
                    {item.name}
                  </span>
                  <Badge tone={item.status === "Active" ? "success" : "neutral"}>{item.status}</Badge>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">
              If you pay in another currency, it's converted at the rate shown before you pay, and that rate is saved
              with the transaction. The -$25 limit is always counted in USD.
            </p>
          </Section>
          <FixedRules
            title="Good to know"
            items={[
              "Pending payments don't count until they're confirmed",
              "You can always add funds, also while checks are paused",
              "Failed payments never change the balance",
            ]}
          />
        </div>
      </div>

      <AnimatePresence>
        {dialog === "topup" && <TopUpModal onClose={() => setDialog(null)} />}
        {dialog === "alert" && <AlertModal settings={settings} onSave={saveSettings} onClose={() => setDialog(null)} />}
        {dialog === "auto" && (
          <AutoTopUpModal settings={settings} onSave={saveSettings} onClose={() => setDialog(null)} />
        )}
        {dialog === "limits" && (
          <LimitsModal settings={settings} onSave={saveSettings} onClose={() => setDialog(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}

function AlertModal({ settings, onSave, onClose }) {
  const [value, setValue] = useState(dollars(settings.lowBalanceAlert));
  const error = !(Number(value) >= 10) ? "Enter at least $10." : null;
  return (
    <Modal
      title="Low balance alert"
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={Boolean(error)}
            onClick={() => {
              onSave({ lowBalanceAlert: cents(value) });
              onClose();
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <Input
        label="Alert when available balance is below (USD)"
        inputMode="decimal"
        value={value}
        onChange={(event) => setValue(event.target.value.replace(/[^\d.]/g, ""))}
        error={value ? error : undefined}
      />
    </Modal>
  );
}

// PR-309: automatic top-up needs the payer's authorisation and spending controls.
function AutoTopUpModal({ settings, onSave, onClose }) {
  const auto = settings.autoTopUp;
  const [values, setValues] = useState({
    below: dollars(auto.below),
    amount: dollars(auto.amount),
    cap: dollars(auto.monthlyCap),
  });
  const [authorised, setAuthorised] = useState(auto.enabled);
  const errors = {
    below: Number(values.below) >= 10 ? null : "At least $10.",
    amount: Number(values.amount) >= 50 ? null : "At least $50.",
    cap: Number(values.cap) >= Number(values.amount) ? null : "Must be at least one top-up.",
  };
  const valid = !Object.values(errors).some(Boolean) && authorised;
  const set = (patch) => setValues((current) => ({ ...current, ...patch }));
  return (
    <Modal
      title="Automatic top-up"
      onClose={onClose}
      footer={
        <>
          {auto.enabled && (
            <Button
              variant="ghost"
              onClick={() => {
                onSave({ autoTopUp: { ...auto, enabled: false } });
                onClose();
              }}
            >
              Turn off
            </Button>
          )}
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              onSave({
                autoTopUp: {
                  ...auto,
                  enabled: true,
                  below: cents(values.below),
                  amount: cents(values.amount),
                  monthlyCap: cents(values.cap),
                },
              });
              onClose();
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="When balance falls below (USD)"
            inputMode="decimal"
            value={values.below}
            onChange={(event) => set({ below: event.target.value.replace(/[^\d.]/g, "") })}
            error={errors.below}
          />
          <Input
            label="Add (USD)"
            inputMode="decimal"
            value={values.amount}
            onChange={(event) => set({ amount: event.target.value.replace(/[^\d.]/g, "") })}
            error={errors.amount}
          />
        </div>
        <Input
          label="No more than, per month (USD)"
          inputMode="decimal"
          value={values.cap}
          onChange={(event) => set({ cap: event.target.value.replace(/[^\d.]/g, "") })}
          error={errors.cap}
          hint="A spending control so automatic top-ups can't run away."
        />
        <p className="text-sm text-ink-soft">
          Pays with <span className="font-medium text-ink">{auto.method}</span>, saved with the payment gateway.
        </p>
        <Switch
          label="I authorise these automatic payments"
          hint="The gateway may ask the cardholder to confirm. You can turn this off at any time."
          checked={authorised}
          onChange={setAuthorised}
        />
      </div>
    </Modal>
  );
}

// PR-322: spending limits for the company and each workspace.
function LimitsModal({ settings, onSave, onClose }) {
  const [monthly, setMonthly] = useState(dollars(settings.spendingLimit.monthly));
  const [perWorkspace, setPerWorkspace] = useState(
    Object.fromEntries(DEMO_WORKSPACES.map((item) => [item.id, dollars(settings.spendingLimit.perWorkspace[item.id])])),
  );
  const over = DEMO_WORKSPACES.find(
    (item) => monthly && perWorkspace[item.id] && Number(perWorkspace[item.id]) > Number(monthly),
  );
  return (
    <Modal
      title="Spending limits"
      description="Leave a field empty for no limit."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={Boolean(over)}
            onClick={() => {
              onSave({
                spendingLimit: {
                  monthly: cents(monthly),
                  perWorkspace: Object.fromEntries(
                    Object.entries(perWorkspace).map(([key, value]) => [key, cents(value)]),
                  ),
                },
              });
              onClose();
            }}
          >
            Save limits
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <Input
          label="Whole company, per month (USD)"
          inputMode="decimal"
          value={monthly}
          onChange={(event) => setMonthly(event.target.value.replace(/[^\d.]/g, ""))}
        />
        {DEMO_WORKSPACES.map((item) => (
          <Input
            key={item.id}
            label={`${item.name}, per month (USD)`}
            inputMode="decimal"
            value={perWorkspace[item.id]}
            onChange={(event) =>
              setPerWorkspace((current) => ({ ...current, [item.id]: event.target.value.replace(/[^\d.]/g, "") }))
            }
            error={over?.id === item.id ? "Can't be higher than the company limit." : undefined}
          />
        ))}
      </div>
    </Modal>
  );
}
