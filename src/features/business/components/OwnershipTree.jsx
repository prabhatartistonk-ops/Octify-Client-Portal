import { Building2, TriangleAlert, UserRound } from "lucide-react";
import { Badge } from "../../../components/ui/Badge";
import { formatDate } from "../../../lib/formatters";
import { RELATIONSHIPS } from "../data/businessConfig";
import { ownershipTree, partyOf } from "../utils/kyb";
import { KybCheckBadge } from "./BusinessBadges";

function PartyLine({ party, link, circular }) {
  const Icon = party.kind === "company" ? Building2 : UserRound;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-surface px-3.5 py-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-muted text-muted">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-ink">{party.name}</span>
        <span className="block text-xs text-muted">
          {link
            ? `${RELATIONSHIPS[link.type]}${link.share ? ` ${link.share}%` : ""} · ${link.source}${
                link.since ? ` · since ${formatDate(link.since)}` : ""
              }`
            : "Business under review"}
        </span>
      </span>
      <span className="ml-auto flex flex-wrap gap-1.5">
        {party.evidence && <KybCheckBadge result={party.evidence} />}
        {(party.flag || circular) && (
          <Badge tone="warning">
            <TriangleAlert className="size-3" aria-hidden="true" />
            {circular ? "Circular ownership" : party.flag}
          </Badge>
        )}
      </span>
    </div>
  );
}

function Branch({ nodes }) {
  return (
    <ul className="ml-4 flex flex-col gap-2 border-l border-line pt-2 pl-4">
      {nodes.map((node) => (
        <li key={`${node.link.from}-${node.link.to}-${node.link.type}`} className="flex flex-col">
          <PartyLine party={node.party} link={node.link} circular={node.circular} />
          {node.children.length > 0 && <Branch nodes={node.children} />}
        </li>
      ))}
    </ul>
  );
}

// Who owns or controls the business, followed through other companies to the people at the end (PR-452).
export function OwnershipTree({ item }) {
  const subject = item.parties.find((party) => party.subject);
  const owners = ownershipTree(item);
  const signers = item.links.filter((link) => link.type === "signs" && link.to === subject.id);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <PartyLine party={subject} />
        {owners.length ? (
          <Branch nodes={owners} />
        ) : (
          <p className="mt-2 ml-8 text-sm text-muted">No owners submitted.</p>
        )}
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">Can sign for {subject.name}</h3>
        {signers.length ? (
          <ul className="flex flex-col gap-2">
            {signers.map((link) => (
              <li key={`${link.from}-signs`}>
                <PartyLine party={partyOf(item, link.from)} link={link} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">Nobody named yet.</p>
        )}
      </div>
    </div>
  );
}
