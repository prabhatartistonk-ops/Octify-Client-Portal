import { useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowLeft, FileText, Headset, Lock } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Textarea } from "../../../components/ui/Textarea";
import { DEMO_COMPANY, workspaceName } from "../../../lib/demoData";
import { formatBytes, formatDateTime } from "../../../lib/formatters";
import { cn } from "../../../lib/utils";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { Avatar } from "../../team/components/TeamParts";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { AttachmentPicker, TicketStatus } from "../components/SupportParts";
import { PRIORITIES, REOPEN_DAYS, TICKET_CATEGORIES } from "../data/supportConfig";
import { useSupportStore } from "../stores/useSupportStore";
import { screenshotImage } from "../../../lib/demoImages";
import { ImageTile } from "../../verifications/components/DetailParts";

const isImage = (file) => /\.(png|jpe?g)$/i.test(file.name);

const DAY = 24 * 60 * 60 * 1000;

// 14.5 One ticket: the conversation with support (PR-340) and its status (PR-339).
export default function TicketDetailPage() {
  const { ticketId } = useParams();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const ticket = useSupportStore((state) => state.tickets.find((item) => item.id === ticketId));
  const reply = useSupportStore((state) => state.reply);
  const setStatus = useSupportStore((state) => state.setStatus);
  const members = useTeamStore((state) => state.members);
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [notice, setNotice] = useState(
    location.state?.created ? "Ticket sent. You'll get an email when support replies." : "",
  );
  const [now] = useState(() => Date.now());

  if (!ticket) return <Navigate to="/support/tickets" replace />;
  const who = (message) =>
    message.from === "support" ? message.by : (members.find((member) => member.id === message.by)?.name ?? "Your team");
  const closed = ticket.status === "Closed";
  const canReopen =
    ticket.status === "Resolved" ||
    (closed && ticket.resolvedAt && now - new Date(ticket.resolvedAt).getTime() < REOPEN_DAYS * DAY);

  function send(event) {
    event.preventDefault();
    if (!text.trim()) return;
    reply(ticket.id, text.trim(), files, user.id);
    setText("");
    setFiles([]);
    setNotice("");
  }

  return (
    <div className="flex flex-col gap-5">
      <Link
        to="/support/tickets"
        className="flex w-fit items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All tickets
      </Link>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
          <header className="border-b border-line px-5 py-4">
            <p className="text-xs text-muted">{ticket.id}</p>
            <h2 className="text-lg font-semibold text-ink">{ticket.subject}</h2>
          </header>
          {notice && (
            <div className="px-5 pt-4">
              <Alert tone="success">{notice}</Alert>
            </div>
          )}
          {ticket.status === "Waiting for Customer" && (
            <div className="px-5 pt-4">
              <Alert tone="warning">Support is waiting for your reply.</Alert>
            </div>
          )}
          <ol className="flex flex-col gap-5 px-5 py-5">
            <AnimatePresence initial={false}>
              {ticket.messages.map((message) => {
                const support = message.from === "support";
                return (
                  <m.li
                    key={message.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-3"
                  >
                    {support ? (
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-fg"
                        aria-hidden="true"
                      >
                        <Headset className="size-4" />
                      </span>
                    ) : (
                      <Avatar name={who(message)} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm">
                        <span className="font-semibold text-ink">{who(message)}</span>
                        <span className="text-xs text-muted"> · {formatDateTime(message.at)}</span>
                      </p>
                      <div
                        className={cn(
                          "mt-1 rounded-xl px-4 py-3 text-sm whitespace-pre-line text-ink-soft",
                          support ? "bg-brand-soft/40" : "bg-surface-muted/60",
                        )}
                      >
                        {message.text}
                      </div>
                      {message.files?.some(isImage) && (
                        <div className="mt-2 grid max-w-md grid-cols-2 gap-2">
                          {message.files.filter(isImage).map((file) => (
                            <ImageTile
                              key={file.name}
                              label={`${file.name} · ${formatBytes(file.size)}`}
                              src={screenshotImage({ title: file.name.replace(/\.[^.]+$/, "").replaceAll("-", " ") })}
                            />
                          ))}
                        </div>
                      )}
                      {message.files?.some((file) => !isImage(file)) && (
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {message.files
                            .filter((file) => !isImage(file))
                            .map((file) => (
                              <li
                                key={file.name}
                                className="flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1 text-xs text-ink-soft"
                              >
                                <FileText className="size-3.5" aria-hidden="true" />
                                {file.name} · {formatBytes(file.size)}
                              </li>
                            ))}
                        </ul>
                      )}
                    </div>
                  </m.li>
                );
              })}
            </AnimatePresence>
          </ol>

          {closed && !canReopen ? (
            <p className="border-t border-line px-5 py-4 text-sm text-muted">
              This ticket is closed. Open a new ticket if you need more help.
            </p>
          ) : ticket.status === "Resolved" || closed ? (
            <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-4">
              <p className="flex-1 text-sm text-muted">
                Marked as resolved. Still not working? You can reopen it for {REOPEN_DAYS} days.
              </p>
              <Button size="sm" variant="outline" onClick={() => setStatus(ticket.id, "Reopened")}>
                Reopen
              </Button>
            </div>
          ) : (
            <form onSubmit={send} className="flex flex-col gap-3 border-t border-line px-5 py-4">
              <Textarea
                label="Reply"
                rows={3}
                maxLength={4000}
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
              <AttachmentPicker files={files} onChange={setFiles} />
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => setStatus(ticket.id, "Resolved")}>
                  Mark as resolved
                </Button>
                <Button type="submit" size="sm" disabled={!text.trim()}>
                  Send reply
                </Button>
              </div>
            </form>
          )}
        </section>

        <aside className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
          <dl className="flex flex-col gap-3.5 text-sm">
            {[
              ["Status", <TicketStatus key="status" status={ticket.status} />],
              ["Category", TICKET_CATEGORIES[ticket.category]],
              ["Priority", `${ticket.priority} · first reply ${PRIORITIES[ticket.priority].toLowerCase()}`],
              ["Company", DEMO_COMPANY.name],
              ["Workspace", ticket.workspace ? workspaceName(ticket.workspace) : "Not about one workspace"],
              ["Asked by", members.find((member) => member.id === ticket.requestedBy)?.name ?? "Your team"],
              ["Created", formatDateTime(ticket.createdAt)],
              ["Handled by", ticket.agent ?? "Waiting to be picked up"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="flex gap-2 rounded-xl bg-surface-muted/60 px-3 py-2.5 text-xs text-muted">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            Support can't open your customers' verification data from a ticket. Octify's internal notes aren't shown
            here.
          </p>
        </aside>
      </div>
    </div>
  );
}
