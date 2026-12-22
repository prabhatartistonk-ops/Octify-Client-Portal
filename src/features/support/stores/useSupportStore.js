import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEMO_TICKETS } from "../data/supportDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const now = () => new Date().toISOString();
const msgId = () => `m_${Math.random().toString(36).slice(2, 8)}`;

// Support tickets created and answered in this browser during the UI phase (PR-337 to PR-340).
export const useSupportStore = create(
  persist(
    (set, get) => ({
      tickets: DEMO_TICKETS,
      helpful: {},

      create: (values, userId) => {
        const number = Math.max(...get().tickets.map((ticket) => Number(ticket.id.split("-")[1]))) + 1;
        const id = `TCK-${number}`;
        set((state) => ({
          tickets: [
            {
              id,
              ...values,
              status: "Open",
              requestedBy: userId,
              createdAt: now(),
              updatedAt: now(),
              agent: null,
              messages: [
                { id: msgId(), from: "customer", by: userId, at: now(), text: values.description, files: values.files },
              ],
            },
            ...state.tickets,
          ],
        }));
        // Demo only: support picks up the new ticket a moment later.
        setTimeout(() => {
          set((state) => ({
            tickets: state.tickets.map((ticket) =>
              ticket.id === id && ticket.status === "Open"
                ? {
                    ...ticket,
                    status: "Assigned",
                    agent: "Priya (Octify support)",
                    updatedAt: now(),
                    messages: [
                      ...ticket.messages,
                      {
                        id: msgId(),
                        from: "support",
                        by: "Priya (Octify support)",
                        at: now(),
                        text: "Thanks, we've got your ticket and I'm looking at it now. I'll reply here.",
                        files: [],
                      },
                    ],
                  }
                : ticket,
            ),
          }));
        }, 2500);
        return id;
      },
      // A reply from the customer moves a ticket waiting on them back to support.
      reply: (id, text, files, userId) =>
        set((state) => ({
          tickets: state.tickets.map((ticket) =>
            ticket.id === id
              ? {
                  ...ticket,
                  status: ticket.status === "Waiting for Customer" ? "In Progress" : ticket.status,
                  updatedAt: now(),
                  messages: [...ticket.messages, { id: msgId(), from: "customer", by: userId, at: now(), text, files }],
                }
              : ticket,
          ),
        })),
      setStatus: (id, status) =>
        set((state) => ({
          tickets: state.tickets.map((ticket) =>
            ticket.id === id
              ? { ...ticket, status, updatedAt: now(), resolvedAt: status === "Resolved" ? now() : ticket.resolvedAt }
              : ticket,
          ),
        })),
      rate: (articleId, value) => set((state) => ({ helpful: { ...state.helpful, [articleId]: value } })),
    }),
    { name: "octify-support", version: 1 },
  ),
);

syncAcrossTabs(useSupportStore);
