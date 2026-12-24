import { useMemo } from "react";
import { BookOpen, Building2, FileCheck2, KeyRound, LifeBuoy, Users, Webhook, Workflow } from "lucide-react";
import { useAuthStore } from "../../../features/auth/stores/useAuthStore";
import { KYB_STATUSES } from "../../../features/business/data/businessConfig";
import { useBusinessCases } from "../../../features/business/stores/useBusinessStore";
import { useDevStore } from "../../../features/developers/stores/useDevStore";
import { ARTICLES } from "../../../features/support/data/articles";
import { useSupportStore } from "../../../features/support/stores/useSupportStore";
import { useTeamStore } from "../../../features/team/stores/useTeamStore";
import { SESSION_STATUSES } from "../../../features/verifications/data/verificationsConfig";
import { useRecords } from "../../../features/verifications/hooks/useRecords";
import { getVerificationAccess } from "../../../features/verifications/utils/access";
import { useWorkflows } from "../../../features/workflows/stores/useWorkflowsStore";
import { workspaceName } from "../../../lib/demoData";
import { NAV_ITEMS } from "../../../lib/navigation";
import { canAccess } from "../../../lib/permissions";

export const GROUPS = [
  { key: "pages", label: "Pages" },
  { key: "sessions", label: "Verifications", icon: FileCheck2 },
  { key: "business", label: "Business verifications", icon: Building2 },
  { key: "workflows", label: "Workflows", icon: Workflow },
  { key: "team", label: "Team members", icon: Users },
  { key: "keys", label: "API keys", icon: KeyRound },
  { key: "webhooks", label: "Webhooks", icon: Webhook },
  { key: "tickets", label: "Support tickets", icon: LifeBuoy },
  { key: "help", label: "Help articles", icon: BookOpen },
];

const join = (...parts) => parts.filter(Boolean).join(" · ");

// Everything the signed-in person may open, as one flat list. Only fields their role may see are searchable.
export function useSearchIndex() {
  const role = useAuthStore((state) => state.user?.role);
  const records = useRecords();
  const cases = useBusinessCases();
  const workflows = useWorkflows();
  const members = useTeamStore((state) => state.members);
  const keys = useDevStore((state) => state.keys);
  const endpoints = useDevStore((state) => state.endpoints);
  const tickets = useSupportStore((state) => state.tickets);

  return useMemo(() => {
    const can = (moduleKey) => canAccess(role, moduleKey);
    const entries = [];

    NAV_ITEMS.filter((item) => can(item.key)).forEach((item) => {
      entries.push({ id: item.to, group: "pages", icon: item.icon, title: item.label, to: item.to });
      (item.children ?? [])
        .filter((child) => !child.roles || child.roles.includes(role))
        .forEach((child) =>
          entries.push({
            id: child.to,
            group: "pages",
            icon: item.icon,
            title: child.label,
            subtitle: item.label,
            to: child.to,
          }),
        );
    });

    if (can("verifications")) {
      const { canSeeCustomer } = getVerificationAccess(role);
      records.forEach((record) =>
        entries.push({
          id: record.id,
          group: "sessions",
          title: canSeeCustomer ? record.customerName : record.id,
          subtitle: join(
            canSeeCustomer && record.id,
            record.ref,
            SESSION_STATUSES[record.status]?.label,
            workspaceName(record.workspace),
          ),
          keywords: [record.id, record.ref, canSeeCustomer && record.customerName],
          to: `/verifications/users/${record.id}`,
        }),
      );
      cases.forEach((item) =>
        entries.push({
          id: item.id,
          group: "business",
          title: item.business,
          subtitle: join(item.ref, KYB_STATUSES[item.status]?.label, workspaceName(item.workspace)),
          keywords: [item.id, item.ref, item.business, item.registrationNumber],
          to: `/verifications/business/${item.id}`,
        }),
      );
    }

    if (can("workflows"))
      workflows.forEach((item) =>
        entries.push({
          id: item.id,
          group: "workflows",
          title: item.name,
          subtitle: join(item.status, item.version && `v${item.version}`, workspaceName(item.workspaceId)),
          keywords: [item.id, item.name, item.description],
          to: `/workflows/${item.id}`,
        }),
      );

    if (can("team"))
      members.forEach((member) =>
        entries.push({
          id: member.id,
          group: "team",
          title: member.name,
          subtitle: join(member.email, member.customRole ?? member.role, member.status),
          keywords: [member.name, member.email, member.role],
          to: "/team/members",
        }),
      );

    if (can("developers")) {
      keys.forEach((key) =>
        entries.push({
          id: key.id,
          group: "keys",
          title: key.name,
          subtitle: join(
            key.environment === "production" ? "Production" : "Sandbox",
            key.revokedAt ? "Revoked" : "Active",
            workspaceName(key.workspace),
          ),
          keywords: [key.name, key.last4],
          to: "/developers/keys",
        }),
      );
      endpoints.forEach((endpoint) =>
        entries.push({
          id: endpoint.id,
          group: "webhooks",
          title: endpoint.name,
          subtitle: join(endpoint.url, workspaceName(endpoint.workspace)),
          keywords: [endpoint.name, endpoint.url],
          to: "/developers/webhooks",
        }),
      );
    }

    if (can("support")) {
      tickets.forEach((ticket) =>
        entries.push({
          id: ticket.id,
          group: "tickets",
          title: ticket.subject,
          subtitle: join(ticket.id, ticket.status),
          keywords: [ticket.id, ticket.subject, ticket.category],
          to: `/support/tickets/${ticket.id}`,
        }),
      );
      ARTICLES.forEach((article) =>
        entries.push({
          id: article.id,
          group: "help",
          title: article.title,
          subtitle: article.summary,
          keywords: [article.title, article.summary],
          to: `/support/help/${article.id}`,
        }),
      );
    }

    return entries.map((entry) => ({
      ...entry,
      haystack: [entry.title, ...(entry.keywords ?? [])].filter(Boolean).join(" ").toLowerCase(),
    }));
  }, [role, records, cases, workflows, members, keys, endpoints, tickets]);
}

const PER_GROUP = 5;

// Ranks title matches first (start of a word beats anywhere), then other searchable fields.
export function searchEntries(entries, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored = [];
  entries.forEach((entry) => {
    if (!words.every((word) => entry.haystack.includes(word))) return;
    const title = entry.title.toLowerCase();
    let score = 0;
    words.forEach((word) => {
      if (title.startsWith(word)) score += 3;
      else if (title.includes(` ${word}`)) score += 2;
      else if (title.includes(word)) score += 1;
    });
    scored.push({ entry, score });
  });
  scored.sort((a, b) => b.score - a.score);
  const counts = {};
  return scored
    .filter(({ entry }) => (counts[entry.group] = (counts[entry.group] ?? 0) + 1) <= PER_GROUP)
    .map(({ entry }) => entry);
}
