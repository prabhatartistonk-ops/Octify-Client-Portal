import { useMemo, useState } from "react";
import { CreditCard, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectBase } from "../../../components/ui/Select";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { FixedRules } from "../../workflows/components/builder/parts";
import { ResetButton, SearchBox } from "../components/Toolbar";
import { TopUpModal } from "../components/TopUpModal";
import { PAYMENT_METHODS, PAYMENT_STATUSES, TAX } from "../data/billingConfig";
import { useBillingContext } from "../hooks/useBillingContext";
import { useWalletStore } from "../stores/useWalletStore";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";

/*
  12.3 Payments for top-ups (PR-302, PR-303, PR-426): every payment with its status. Only Successful ones
  were added to the wallet.
*/
export default function PaymentsPage() {
  const { canManage } = useBillingContext();
  const payments = useWalletStore((state) => state.payments);
  const cancelPayment = useWalletStore((state) => state.cancelPayment);
  const [status, setStatus] = useState(ALL);
  const [method, setMethod] = useState(ALL);
  const [query, setQuery] = useState("");
  const [topUp, setTopUp] = useState(false);
  const [openId, setOpenId] = useState(null);
  const rows = useMemo(
    () =>
      payments.filter(
        (item) =>
          (status === ALL || item.status === status) &&
          (method === ALL || item.method === method) &&
          (!query.trim() || `${item.id} ${item.reference}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [payments, status, method, query],
  );
  const opened = payments.find((item) => item.id === openId);

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <CreditCard className="size-5 text-muted" aria-hidden="true" />
            Payments
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
          {canManage && (
            <Button size="sm" onClick={() => setTopUp(true)}>
              <Plus className="size-4" aria-hidden="true" />
              Add funds
            </Button>
          )}
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Status"
            size="sm"
            prefix="Status"
            options={[
              { value: ALL, label: "All" },
              ...Object.keys(PAYMENT_STATUSES).map((value) => ({ value, label: value })),
            ]}
            value={status}
            onChange={setStatus}
            className="w-fit"
            menuClassName="w-52"
          />
          <SelectBase
            aria-label="Method"
            size="sm"
            prefix="Method"
            options={[
              { value: ALL, label: "All" },
              ...Object.entries(PAYMENT_METHODS).map(([value, info]) => ({ value, label: info.label })),
            ]}
            value={method}
            onChange={setMethod}
            className="w-fit"
            menuClassName="w-48"
          />
          {(status !== ALL || method !== ALL || query) && (
            <ResetButton
              onClick={() => {
                setStatus(ALL);
                setMethod(ALL);
                setQuery("");
              }}
            />
          )}
          <SearchBox label="Search payments" value={query} onChange={setQuery} placeholder="Payment ID or reference" />
        </div>
        {rows.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">No payments match these filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[820px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Payment
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Method
                  </Th>
                  <Th scope="col" className="px-3 py-3 text-right font-medium">
                    Added to wallet
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 text-right font-medium md:table-cell">
                    Paid incl. {TAX.label}
                  </Th>
                  <Th scope="col" className="py-3 pr-5 pl-3 font-medium">
                    Status
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {rows.map((item) => (
                  <Tr
                    key={item.id}
                    onClick={() => setOpenId(item.id)}
                    className="cursor-pointer transition-colors hover:bg-surface-muted/50"
                  >
                    <Td className="py-3 pr-3 pl-5">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setOpenId(item.id);
                        }}
                        className="text-left"
                      >
                        <span className="block font-mono text-[13px] font-semibold text-ink hover:underline">
                          {item.id}
                        </span>
                        <span className="block text-xs text-muted">{formatDateTime(item.createdAt)}</span>
                      </button>
                    </Td>
                    <Td className="hidden px-3 py-3 text-ink-soft md:table-cell">
                      {PAYMENT_METHODS[item.method].label}
                    </Td>
                    <Td className="px-3 py-3 text-right font-medium text-ink tabular-nums">
                      {formatMoney(item.amount)}
                    </Td>
                    <Td className="hidden px-3 py-3 text-right text-ink-soft tabular-nums md:table-cell">
                      {formatMoney(item.amount + item.tax)}
                    </Td>
                    <Td className="py-3 pr-5 pl-3 whitespace-nowrap">
                      <Badge tone={PAYMENT_STATUSES[item.status]} dot>
                        {item.status}
                      </Badge>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
      </section>
      <FixedRules
        title="How payments work"
        items={[
          "The wallet is credited only after the payment is confirmed; requests that aren't verified never add money",
          "Failed or cancelled payments never change the balance",
          "Repeated notifications for one payment credit it once",
          "Refunds are made by Octify finance and point to the original payment",
        ]}
      />
      <AnimatePresence>
        {topUp && <TopUpModal onClose={() => setTopUp(false)} />}
        {opened && (
          <Modal
            title={`Payment ${opened.id}`}
            description={opened.status}
            onClose={() => setOpenId(null)}
            footer={
              <>
                {canManage && opened.status === "Pending" && (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      cancelPayment(opened.id);
                      setOpenId(null);
                    }}
                  >
                    Cancel payment
                  </Button>
                )}
                <Button variant="outline" onClick={() => setOpenId(null)}>
                  Close
                </Button>
              </>
            }
          >
            <dl className="divide-y divide-line">
              {[
                [
                  "Status",
                  <Badge key="s" tone={PAYMENT_STATUSES[opened.status]} dot>
                    {opened.status}
                  </Badge>,
                ],
                ["Method", PAYMENT_METHODS[opened.method].label],
                ["Added to wallet", formatMoney(opened.amount)],
                [TAX.label, formatMoney(opened.tax)],
                ["Total paid", formatMoney(opened.amount + opened.tax)],
                [
                  "Reference",
                  <span key="r" className="font-mono text-[13px]">
                    {opened.reference}
                  </span>,
                ],
                ["Created", formatDateTime(opened.createdAt)],
                [
                  "Wallet transaction",
                  opened.creditedTx ? (
                    <span key="t" className="font-mono text-[13px]">
                      {opened.creditedTx}
                    </span>
                  ) : (
                    "None, nothing was added"
                  ),
                ],
                ...(opened.note ? [["Note", opened.note]] : []),
              ].map(([label, value]) => (
                <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr]">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
