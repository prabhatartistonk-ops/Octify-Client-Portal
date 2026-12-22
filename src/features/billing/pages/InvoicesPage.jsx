import { useMemo, useState } from "react";
import { Download, Eye, FileText } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { SelectBase } from "../../../components/ui/Select";
import { getCountry } from "../../../lib/countries";
import { formatDate, formatMoney } from "../../../lib/formatters";
import { ResetButton, SearchBox } from "../components/Toolbar";
import { TAX } from "../data/billingConfig";
import { DEMO_INVOICES } from "../data/billingDemo";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";
import { TBody, Table, Td, Tr } from "../../../components/ui/DataTable";

const ALL = "all";

function invoiceHtml(invoice) {
  const address = invoice.company.address;
  const row = (label, amount) => `<Tr><Td>${label}</Td><Td style="text-align:right">${formatMoney(amount)}</Td></Tr>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${invoice.number}</title>
<style>body{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;color:#111}table{width:100%;border-collapse:collapse}td{padding:6px 0;border-bottom:1px solid #eee}.total td{font-weight:700}</style></head><body>
<h1>Invoice ${invoice.number}</h1><p>Octify Technologies Pvt Ltd</p>
<p><strong>${invoice.company.legalName}</strong><br>${address.line1}<br>${address.city}, ${address.region} ${address.postalCode}<br>${getCountry(address.country)?.name ?? address.country}<br>Reg. ${invoice.company.registrationNumber}</p>
<p>Billing period: ${invoice.period}<br>Issued: ${formatDate(invoice.issuedAt)}</p>
<Table>${invoice.lines.map(([label, amount]) => row(label, amount)).join("")}${invoice.discount ? row("Discount", -invoice.discount) : ""}${row(`${TAX.label} ${Math.round(TAX.rate * 100)}%`, invoice.tax)}<Tr class="total"><Td>Total (${invoice.currency})</Td><Td style="text-align:right">${formatMoney(invoice.total)}</Td></Tr></Table>
<p>${invoice.status}. Wallet transaction ${invoice.txRef}. No separate payment is due.</p></body></html>`;
}

function download(invoice) {
  const url = URL.createObjectURL(new Blob([invoiceHtml(invoice)], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${invoice.number}.html`;
  link.click();
  URL.revokeObjectURL(url);
}

/*
  12.6 Invoices (PR-318 to PR-320): documents for prepaid charges, each tied to its wallet transaction.
  They never ask for a separate payment.
*/
export default function InvoicesPage() {
  const { loading, failed, retry } = useListState();
  const [kind, setKind] = useState(ALL);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);
  const rows = useMemo(
    () =>
      DEMO_INVOICES.filter(
        (item) =>
          (kind === ALL || (kind === "topup" ? item.topUp : !item.topUp)) &&
          (!query.trim() || `${item.number} ${item.period}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [kind, query],
  );

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <FileText className="size-5 text-muted" aria-hidden="true" />
            Invoices
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Kind"
            size="sm"
            prefix="Show"
            options={[
              { value: ALL, label: "All" },
              { value: "monthly", label: "Monthly statements" },
              { value: "topup", label: "Top-up invoices" },
            ]}
            value={kind}
            onChange={setKind}
            className="w-fit"
            menuClassName="w-52"
          />
          {(kind !== ALL || query) && (
            <ResetButton
              onClick={() => {
                setKind(ALL);
                setQuery("");
              }}
            />
          )}
          <SearchBox label="Search invoices" value={query} onChange={setQuery} placeholder="Invoice number or month" />
        </div>
        {loading ? (
          <ListLoading label="Loading invoices" />
        ) : failed ? (
          <ListError what="invoices" onRetry={retry} />
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <FileText className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{DEMO_INVOICES.length ? "No invoices match" : "No invoices yet"}</p>
            <p className="max-w-sm text-sm text-muted">
              {DEMO_INVOICES.length
                ? "Try another search or show all invoices."
                : "Your first invoice appears after your first top-up or monthly charge."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((invoice) => (
              <li key={invoice.number} className="flex flex-wrap items-center gap-3 px-4 py-3.5 sm:px-5">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-sm font-semibold text-ink">{invoice.number}</p>
                  <p className="text-xs text-muted">
                    {invoice.period} · issued {formatDate(invoice.issuedAt)} · wallet {invoice.txRef}
                  </p>
                </div>
                <Badge tone="success" dot>
                  {invoice.status}
                </Badge>
                <span className="w-24 text-right font-semibold text-ink tabular-nums">
                  {formatMoney(invoice.total)}
                </span>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setOpen(invoice)}
                    aria-label={`View ${invoice.number}`}
                  >
                    <Eye className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => download(invoice)}
                    aria-label={`Download ${invoice.number}`}
                  >
                    <Download className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="text-xs text-muted">
        Invoices record what was paid from your prepaid wallet; there's nothing extra to pay. Refunds are made by Octify
        finance and point to the original transaction.
      </p>
      <AnimatePresence>
        {open && (
          <Modal
            title={`Invoice ${open.number}`}
            description={open.period}
            size="lg"
            onClose={() => setOpen(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setOpen(null)}>
                  Close
                </Button>
                <Button onClick={() => download(open)}>
                  <Download className="size-4" aria-hidden="true" />
                  Download
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted">From</p>
                  <p className="text-ink">Octify Technologies Pvt Ltd</p>
                </div>
                <div>
                  <p className="text-xs text-muted">To</p>
                  <p className="text-ink">{open.company.legalName}</p>
                  <p className="text-ink-soft">
                    {open.company.address.line1}, {open.company.address.city}
                  </p>
                  <p className="text-xs text-muted">Reg. {open.company.registrationNumber}</p>
                </div>
              </div>
              <Table className="w-full">
                <TBody className="divide-y divide-line">
                  {open.lines.map(([label, amount]) => (
                    <Tr key={label}>
                      <Td className="py-2 text-ink">{label}</Td>
                      <Td className="py-2 text-right tabular-nums">{formatMoney(amount)}</Td>
                    </Tr>
                  ))}
                  {open.discount > 0 && (
                    <Tr>
                      <Td className="py-2 text-success">Volume discount</Td>
                      <Td className="py-2 text-right text-success tabular-nums">-{formatMoney(open.discount)}</Td>
                    </Tr>
                  )}
                  <Tr>
                    <Td className="py-2 text-ink-soft">
                      {TAX.label} {Math.round(TAX.rate * 100)}%
                    </Td>
                    <Td className="py-2 text-right tabular-nums">{formatMoney(open.tax)}</Td>
                  </Tr>
                  <Tr className="font-semibold">
                    <Td className="py-2 text-ink">Total ({open.currency})</Td>
                    <Td className="py-2 text-right text-ink tabular-nums">{formatMoney(open.total)}</Td>
                  </Tr>
                </TBody>
              </Table>
              <p className="rounded-xl bg-success-soft px-3.5 py-3 text-success">
                {open.status} · wallet transaction <span className="font-mono">{open.txRef}</span>. No separate payment
                is due.
              </p>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
