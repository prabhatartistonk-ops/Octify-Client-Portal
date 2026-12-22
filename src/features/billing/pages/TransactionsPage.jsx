import { useMemo, useState } from "react";
import { Download, Receipt } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectBase } from "../../../components/ui/Select";
import { downloadCsv } from "../../../lib/csv";
import { formatDateTime, formatMoney } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { ResetButton, SearchBox } from "../components/Toolbar";
import { TRANSACTION_TYPES } from "../data/billingConfig";
import { useWalletStore } from "../stores/useWalletStore";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";
const DAY = 24 * 60 * 60 * 1000;
const RANGES = { 7: "Last 7 days", 30: "Last 30 days", 90: "Last 90 days", all: "All time" };
const inRange = (iso, range) => range === "all" || Date.now() - new Date(iso).getTime() <= Number(range) * DAY;

/*
  12.4 Wallet transactions (PR-304, PR-305, PR-310): every movement of money with its type, amount, reference
  and status. History is never changed; corrections are new transactions.
*/
export default function TransactionsPage() {
  const transactions = useWalletStore((state) => state.transactions);
  const [type, setType] = useState(ALL);
  const [range, setRange] = useState("30");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const rows = useMemo(
    () =>
      transactions.filter(
        (item) =>
          (type === ALL || item.type === type) &&
          inRange(item.at, range) &&
          (!query.trim() || `${item.id} ${item.ref} ${item.text}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [transactions, type, range, query],
  );
  const credits = rows.filter((item) => item.amount > 0).reduce((sum, item) => sum + item.amount, 0);
  const debits = rows.filter((item) => item.amount < 0).reduce((sum, item) => sum + item.amount, 0);
  const opened = transactions.find((item) => item.id === openId);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Money in", credits, "text-success"],
          ["Money out", debits, "text-ink"],
          ["Net", credits + debits, credits + debits < 0 ? "text-danger" : "text-ink"],
        ].map(([label, value, tone]) => (
          <div key={label} className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-sm text-muted">
              {label} · {RANGES[range].toLowerCase()}
            </p>
            <p className={cn("mt-1 text-2xl font-semibold tabular-nums", tone)}>{formatMoney(value)}</p>
          </div>
        ))}
      </div>
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <Receipt className="size-5 text-muted" aria-hidden="true" />
            Transactions
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
          <Button
            size="sm"
            variant="outline"
            disabled={!rows.length}
            onClick={() =>
              downloadCsv("octify-wallet-transactions.csv", [
                ["ID", "Time", "Type", "Amount (USD)", "Reference", "Status", "Description", "Balance after (USD)"],
                ...rows.map((item) => [
                  item.id,
                  item.at,
                  TRANSACTION_TYPES[item.type],
                  item.amount / 100,
                  item.ref,
                  item.status,
                  item.text,
                  item.balanceAfter / 100,
                ]),
              ])
            }
          >
            <Download className="size-4" aria-hidden="true" />
            Export CSV
          </Button>
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Type"
            size="sm"
            prefix="Type"
            options={[
              { value: ALL, label: "All" },
              ...Object.entries(TRANSACTION_TYPES).map(([value, label]) => ({ value, label })),
            ]}
            value={type}
            onChange={setType}
            className="w-fit"
            menuClassName="w-56"
          />
          <SelectBase
            aria-label="Date"
            size="sm"
            prefix="Date"
            options={Object.entries(RANGES).map(([value, label]) => ({ value, label }))}
            value={range}
            onChange={setRange}
            className="w-fit"
            menuClassName="w-44"
          />
          {(type !== ALL || range !== "30" || query) && (
            <ResetButton
              onClick={() => {
                setType(ALL);
                setRange("30");
                setQuery("");
              }}
            />
          )}
          <SearchBox
            label="Search transactions"
            value={query}
            onChange={setQuery}
            placeholder="ID, reference or text"
          />
        </div>
        {rows.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted">No transactions in this period.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[880px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Transaction
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Reference
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Time
                  </Th>
                  <Th scope="col" className="px-3 py-3 text-right font-medium">
                    Amount
                  </Th>
                  <Th scope="col" className="hidden py-3 pr-5 pl-3 text-right font-medium lg:table-cell">
                    Balance after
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
                        <span className="flex flex-wrap items-center gap-2 font-medium text-ink hover:underline">
                          {TRANSACTION_TYPES[item.type]}
                          {item.status === "Held" && <Badge tone="warning">Held</Badge>}
                        </span>
                        <span className="block text-xs text-muted">
                          {item.text} · <span className="font-mono">{item.id}</span>
                        </span>
                      </button>
                    </Td>
                    <Td className="hidden px-3 py-3 font-mono text-xs text-ink-soft md:table-cell">{item.ref}</Td>
                    <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                      {formatDateTime(item.at)}
                    </Td>
                    <Td
                      className={cn(
                        "px-3 py-3 text-right font-medium whitespace-nowrap tabular-nums",
                        item.amount > 0 ? "text-success" : "text-ink",
                      )}
                    >
                      {item.amount > 0 ? "+" : ""}
                      {formatMoney(item.amount)}
                    </Td>
                    <Td className="hidden py-3 pr-5 pl-3 text-right text-ink-soft tabular-nums lg:table-cell">
                      {formatMoney(item.balanceAfter)}
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        )}
      </section>
      <p className="text-xs text-muted">
        Transactions can't be edited or deleted. A correction is a new transaction that points to the original.
      </p>
      <AnimatePresence>
        {opened && (
          <Modal
            title={TRANSACTION_TYPES[opened.type]}
            description={opened.id}
            onClose={() => setOpenId(null)}
            footer={
              <Button variant="outline" onClick={() => setOpenId(null)}>
                Close
              </Button>
            }
          >
            <dl className="divide-y divide-line">
              {[
                ["Amount", `${opened.amount > 0 ? "+" : ""}${formatMoney(opened.amount)} ${opened.currency}`],
                ["Company", opened.company],
                ["Time", formatDateTime(opened.at)],
                ["Reference", opened.ref],
                ["Status", opened.status],
                ["Description", opened.text],
                ["Balance after", formatMoney(opened.balanceAfter)],
                ...(opened.adjustment
                  ? [
                      ["Reason", opened.adjustment.reason],
                      ["Made by", opened.adjustment.by],
                      [
                        "Approved by",
                        `${opened.adjustment.approvedBy} · ${formatDateTime(opened.adjustment.approvedAt)}`,
                      ],
                    ]
                  : []),
              ].map(([label, value]) => (
                <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr]">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-sm break-words text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {opened.adjustment && (
              <p className="mt-3 text-xs text-muted">
                Manual adjustments are made by authorised Octify finance staff and need a second approval.
              </p>
            )}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
