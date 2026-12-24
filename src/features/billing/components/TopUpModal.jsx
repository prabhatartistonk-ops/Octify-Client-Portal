import { useState } from "react";
import { CircleCheck, Landmark, LoaderCircle, CreditCard } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { formatMoney } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { CopyButton } from "../../developers/components/DevParts";
import { MIN_TOP_UP, PAYMENT_METHODS, TAX, TOP_UP_PRESETS } from "../data/billingConfig";
import { useWalletStore } from "../stores/useWalletStore";

const ICONS = { gateway: CreditCard, bank: Landmark };

/*
  12.3 Wallet top-up (PR-302, PR-303, PR-315 to PR-317): amount, method and tax, then the payment status.
  The wallet is credited only when the payment is confirmed. Card details are entered on the gateway's page,
  never here.
*/
export function TopUpModal({ onClose }) {
  const startPayment = useWalletStore((state) => state.startPayment);
  const confirmPayment = useWalletStore((state) => state.confirmPayment);
  const payments = useWalletStore((state) => state.payments);
  const [amount, setAmount] = useState(50000);
  const [custom, setCustom] = useState("");
  const [method, setMethod] = useState("gateway");
  const [error, setError] = useState("");
  const [paymentId, setPaymentId] = useState(null);
  const payment = payments.find((item) => item.id === paymentId);
  const value = custom ? Math.round(Number(custom) * 100) : amount;
  const tax = Math.round(value * TAX.rate);

  const pay = () => {
    if (!Number.isFinite(value) || value < MIN_TOP_UP)
      return setError(`The smallest top-up is ${formatMoney(MIN_TOP_UP)}.`);
    if (value > 10000000) return setError("For more than $100,000, contact Octify finance.");
    const id = startPayment({ method, amount: value, tax });
    setPaymentId(id);
    if (method === "gateway") setTimeout(() => confirmPayment(id, true), 1800);
  };

  if (payment)
    return (
      <Modal
        title={
          payment.status === "Successful"
            ? "Funds added"
            : method === "bank"
              ? "Make the bank transfer"
              : "Confirming your payment"
        }
        onClose={onClose}
        footer={
          <Button onClick={onClose}>{payment.status === "Successful" || method === "bank" ? "Done" : "Close"}</Button>
        }
      >
        <div className="flex flex-col items-center gap-3 py-2 text-center" aria-live="polite">
          {payment.status === "Successful" ? (
            <CircleCheck className="size-12 text-success" aria-hidden="true" />
          ) : method === "gateway" ? (
            <LoaderCircle className="size-12 animate-spin text-brand-fg" aria-hidden="true" />
          ) : (
            <Landmark className="size-12 text-brand-fg" aria-hidden="true" />
          )}
          <p className="text-2xl font-semibold text-ink tabular-nums">{formatMoney(payment.amount)}</p>
          <p className="max-w-sm text-sm text-ink-soft">
            {payment.status === "Successful"
              ? "Added to your available balance. Any paused work starts again once the balance covers the next charge."
              : method === "gateway"
                ? "Waiting for the payment gateway to confirm. The balance changes only after it does."
                : `Transfer ${formatMoney(payment.amount + payment.tax)} including ${TAX.label}. Use the reference below so we can match it.`}
          </p>
          {method === "bank" && (
            <div className="mt-2 w-full rounded-xl border border-line p-4 text-left text-sm">
              {[
                ["Account name", "Octify Technologies Pvt Ltd"],
                ["Bank", "Demo Bank, Mumbai"],
                ["Account number", "•••• 0042 (full number on your pro forma invoice)"],
                ["Reference", payment.reference],
              ].map(([label, text]) => (
                <div key={label} className="flex items-center justify-between gap-3 py-1">
                  <span className="text-muted">{label}</span>
                  <span className="flex items-center gap-1 text-right font-medium text-ink">
                    {text}
                    {label === "Reference" && <CopyButton value={text} label="Copy" />}
                  </span>
                </div>
              ))}
            </div>
          )}
          <p className="text-xs text-muted">
            Payment {payment.id} · {payment.status}
          </p>
        </div>
      </Modal>
    );

  return (
    <Modal
      title="Add funds"
      description="Every plan is prepaid. Funds are used for checks as they happen."
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={pay}>
            {method === "gateway" ? `Pay ${formatMoney(value + tax)}` : "Get transfer details"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">Amount</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TOP_UP_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setAmount(preset);
                  setCustom("");
                  setError("");
                }}
                aria-pressed={!custom && amount === preset}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-sm font-semibold tabular-nums transition-colors",
                  !custom && amount === preset
                    ? "border-brand bg-brand-soft/50 text-brand-fg"
                    : "border-line text-ink hover:bg-surface-muted",
                )}
              >
                {formatMoney(preset)}
              </button>
            ))}
          </div>
          <div className="mt-3">
            <Input
              label="Or another amount (USD)"
              inputMode="decimal"
              placeholder="e.g. 750"
              value={custom}
              onChange={(event) => {
                setCustom(event.target.value.replace(/[^\d.]/g, ""));
                setError("");
              }}
              error={error}
            />
          </div>
        </fieldset>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium text-ink">Payment method</legend>
          {Object.entries(PAYMENT_METHODS).map(([key, info]) => {
            const Icon = ICONS[key];
            return (
              <label
                key={key}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border p-3.5 transition-colors",
                  method === key ? "border-brand bg-brand-soft/40" : "border-line hover:bg-surface-muted/60",
                )}
              >
                <input
                  type="radio"
                  name="method"
                  checked={method === key}
                  onChange={() => setMethod(key)}
                  className="mt-0.5 size-4 accent-brand"
                />
                <Icon className="mt-0.5 size-4 text-muted" aria-hidden="true" />
                <span>
                  <span className="block text-sm font-medium text-ink">{info.label}</span>
                  <span className="block text-xs text-muted">{info.text}</span>
                </span>
              </label>
            );
          })}
        </fieldset>
        <dl className="rounded-xl bg-surface-muted/60 p-3.5 text-sm">
          {[
            ["Added to wallet", formatMoney(value || 0)],
            [`${TAX.label} (${Math.round(TAX.rate * 100)}%)`, formatMoney(tax || 0)],
            ["You pay", formatMoney((value || 0) + (tax || 0))],
          ].map(([label, text], index) => (
            <div
              key={label}
              className={cn(
                "flex justify-between py-0.5",
                index === 2 && "mt-1 border-t border-line pt-1.5 font-semibold text-ink",
              )}
            >
              <dt className={index === 2 ? "" : "text-muted"}>{label}</dt>
              <dd className="tabular-nums">{text}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted">
          Billed in USD. Paying in another currency? How it's converted for the -$25 limit is still being decided, so
          check with Octify finance first.
        </p>
      </div>
    </Modal>
  );
}
