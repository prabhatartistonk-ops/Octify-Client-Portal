import { useEffect, useState } from "react";
import { Mail, MessageSquare, QrCode as QrIcon, Send } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedCollapse } from "../../../components/motion/Animated";
import { Button } from "../../../components/ui/Button";
import { Card, CardBody, CardHeader } from "../../../components/ui/Card";
import { Modal } from "../../../components/ui/Modal";
import { formatDateTime, maskEmail, maskValue } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { CopyLink } from "./CopyLink";
import { QrCode } from "./QrCode";

// PROPOSAL: one resend a minute, so customers aren't flooded (PR-137, PR-144).
const RESEND_WAIT_SECONDS = 60;

/*
  The customer's link for a session still waiting on them (PR-062, PR-065, PR-066): copy it, show a QR code to
  continue on a phone, or send it again to the contact details already on the session.
*/
export function SessionLink({ record, url, customer, canSend }) {
  const [showQr, setShowQr] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    if (!wait) return undefined;
    const timer = setTimeout(() => setWait((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const resubmission = record.status === "resubmission";
  return (
    <Card className="mb-6">
      <CardHeader
        title="Customer link"
        description={
          resubmission
            ? `The customer uses this link to send the requested items again. It works until ${formatDateTime(record.expiresAt)}.`
            : `Works until ${formatDateTime(record.expiresAt)}. Send it to this customer only. Progress is kept if they stop and come back.`
        }
        action={
          canSend && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" aria-expanded={showQr} onClick={() => setShowQr((value) => !value)}>
                <QrIcon className="size-4" aria-hidden="true" />
                {showQr ? "Hide QR code" : "QR code"}
              </Button>
              <Button size="sm" variant="outline" disabled={wait > 0} onClick={() => setSending(true)}>
                <Send className="size-4" aria-hidden="true" />
                {wait > 0 ? `Send again in ${wait}s` : "Send again"}
              </Button>
            </div>
          )
        }
      />
      <CardBody className="flex flex-col gap-4">
        <CopyLink url={url} />
        <AnimatePresence initial={false}>
          {showQr && (
            <AnimatedCollapse>
              <div className="flex flex-wrap items-center gap-5 rounded-xl bg-surface-muted/50 p-4">
                <QrCode value={url} />
                <p className="max-w-sm text-sm text-ink-soft">
                  The customer scans this with their phone camera to carry on there. Their earlier steps are kept, and
                  the code stops working when the session expires.
                </p>
              </div>
            </AnimatedCollapse>
          )}
        </AnimatePresence>
        {sent && (
          <p role="status" className="text-sm text-success">
            Sent again by {sent.by} at {formatDateTime(sent.at)}. It's the same link, so anything the customer already
            did is kept.
          </p>
        )}
      </CardBody>
      <AnimatePresence>
        {sending && (
          <SendAgainModal
            customer={customer}
            onClose={() => setSending(false)}
            onSent={(channel) => {
              setSending(false);
              setSent({ by: channel === "email" ? "email" : "SMS", at: new Date().toISOString() });
              setWait(RESEND_WAIT_SECONDS);
            }}
          />
        )}
      </AnimatePresence>
    </Card>
  );
}

function SendAgainModal({ customer, onClose, onSent }) {
  const channels = [
    customer?.email && { id: "email", icon: Mail, label: "Email", to: maskEmail(customer.email) },
    customer?.phone && {
      id: "sms",
      icon: MessageSquare,
      label: "SMS",
      to: `•••• ${maskValue(customer.phone.replace(/\s/g, ""), 4).slice(-4)}`,
    },
  ].filter(Boolean);
  const [channel, setChannel] = useState(channels[0]?.id);
  const [busy, setBusy] = useState(false);

  function send() {
    setBusy(true);
    // Demo only: stands in for the message service.
    setTimeout(() => onSent(channel), 700);
  }

  return (
    <Modal
      title="Send the link again?"
      description="Only to contact details already on this session."
      size="sm"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} disabled={!channel} onClick={send}>
            Send
          </Button>
        </>
      }
    >
      {channels.length === 0 ? (
        <p className="text-sm text-ink-soft">
          This session has no email or phone. Copy the link and share it yourself.
        </p>
      ) : (
        <div role="radiogroup" aria-label="Send by" className="flex flex-col gap-2">
          {channels.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={channel === item.id}
              onClick={() => setChannel(item.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors",
                channel === item.id ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-muted",
              )}
            >
              <item.icon className="size-4 text-muted" aria-hidden="true" />
              <span className="flex-1 text-sm font-medium text-ink">{item.label}</span>
              <span className="font-mono text-xs text-ink-soft">{item.to}</span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  );
}
