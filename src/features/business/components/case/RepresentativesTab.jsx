import { Link } from "react-router-dom";
import { Card, CardHeader } from "../../../../components/ui/Card";
import { partyOf } from "../../utils/kyb";
import { KybCheckBadge } from "../BusinessBadges";

// Each representative's identity check and, separately, their authority to act for the business.
export function RepresentativesTab({ item }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {item.representatives.map((rep) => (
        <Card key={rep.party}>
          <CardHeader title={partyOf(item, rep.party)?.name} description={rep.role} />
          <ul className="divide-y divide-line">
            <li className="flex items-start justify-between gap-4 px-6 py-3.5">
              <span>
                <span className="block text-sm font-medium text-ink">Identity check</span>
                {rep.session ? (
                  <Link
                    to={`/verifications/users/${rep.session}`}
                    className="font-mono text-xs text-brand-fg hover:underline"
                  >
                    {rep.session}
                  </Link>
                ) : (
                  <span className="text-xs text-muted">Checked in this case</span>
                )}
              </span>
              <KybCheckBadge result={rep.identity} />
            </li>
            <li className="flex items-start justify-between gap-4 px-6 py-3.5">
              <span>
                <span className="block text-sm font-medium text-ink">Authority to act</span>
                <span className="text-xs text-muted">{rep.authorityNote}</span>
              </span>
              <KybCheckBadge result={rep.authority} />
            </li>
          </ul>
        </Card>
      ))}
    </div>
  );
}
