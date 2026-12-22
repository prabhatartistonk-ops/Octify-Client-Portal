import { Link } from "react-router-dom";
import {
  BarChart3,
  Building2,
  ChevronRight,
  Database,
  FileCheck2,
  Layers,
  Plug,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { IdText } from "../../../components/ui/IdText";
import { getCountry } from "../../../lib/countries";
import { DEMO_COMPANY } from "../../../lib/demoData";
import { formatMoney } from "../../../lib/formatters";
import { DEMO_PLAN } from "../../billing/data/billingDemo";
import { useWalletStore } from "../../billing/stores/useWalletStore";
import { useDevStore } from "../../developers/stores/useDevStore";
import { keyStatus } from "../../developers/utils/dev";
import { PROVIDERS } from "../../storage/data/storageConfig";
import { useStorageStore } from "../../storage/stores/useStorageStore";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { useRecords } from "../../verifications/hooks/useRecords";
import { useOrgWorkspaces } from "../stores/useOrgWorkspaces";

function Tile({ to, icon: Icon, title, value, detail }) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-card"
    >
      <span className="flex items-center gap-2 text-sm text-muted">
        <Icon className="size-4" aria-hidden="true" />
        {title}
        <ChevronRight className="ml-auto size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
      <span className="text-2xl font-semibold text-ink tabular-nums">{value}</span>
      <span className="text-xs text-muted">{detail}</span>
    </Link>
  );
}

// 13.1 Organisation overview (PR-029): everything that belongs to this company, in one place.
export default function OverviewPage() {
  const members = useTeamStore((state) => state.members);
  const invites = useTeamStore((state) => state.invites);
  const workspaces = useOrgWorkspaces((state) => state.workspaces);
  const available = useWalletStore((state) => state.available);
  const connection = useStorageStore((state) => state.connection);
  const keys = useDevStore((state) => state.keys);
  const endpoints = useDevStore((state) => state.endpoints);
  const records = useRecords();

  const team = members.filter((member) => member.status !== "Removed");
  const active = team.filter((member) => member.status === "Active");
  const withTwoFactor = active.filter((member) => member.twoFactor).length;
  const company = DEMO_COMPANY;

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-wrap items-start gap-5 rounded-2xl border border-line bg-surface p-5">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand-fg">
          <Building2 className="size-6" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-64">
          <h2 className="text-xl font-semibold text-ink">{company.name}</h2>
          <p className="text-sm text-ink-soft">{company.legalName}</p>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Everything below belongs to {company.name} only. Other companies on Octify can't see your team, records,
            settings or reports.
          </p>
        </div>
        <dl className="grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-muted">Registered in</dt>
            <dd className="text-ink">{getCountry(company.registrationCountry)?.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Registration number</dt>
            <dd className="break-all text-ink">{company.registrationNumber}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Website</dt>
            <dd className="text-ink">{company.website.replace("https://", "")}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Organisation ID</dt>
            <dd>
              <IdText value={company.id} />
            </dd>
          </div>
        </dl>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <li>
          <Tile
            to="/team/members"
            icon={Users}
            title="Team members"
            value={active.length}
            detail={`${team.length - active.length} disabled · ${invites.filter((item) => item.status === "Pending").length} invitations waiting`}
          />
        </li>
        <li>
          <Tile
            to="/workspaces/list"
            icon={Layers}
            title="Workspaces"
            value={workspaces.filter((item) => item.status === "Active").length}
            detail={`${workspaces.filter((item) => item.status === "Inactive").length} inactive · ${workspaces.filter((item) => item.status === "Archived").length} archived`}
          />
        </li>
        <li>
          <Tile
            to="/verifications"
            icon={FileCheck2}
            title="Verification records"
            value={records.length}
            detail="Across the workspaces you can reach"
          />
        </li>
        <li>
          <Tile
            to="/billing/wallet"
            icon={Wallet}
            title="Billing"
            value={formatMoney(available)}
            detail={`${DEMO_PLAN.name} plan · prepaid wallet`}
          />
        </li>
        <li>
          <Tile
            to="/security"
            icon={ShieldCheck}
            title="Security"
            value={`${withTwoFactor} of ${active.length}`}
            detail="Active members with two-factor sign-in"
          />
        </li>
        <li>
          <Tile
            to="/storage/overview"
            icon={Database}
            title="Storage"
            value={PROVIDERS[connection.provider]?.label ?? "Octify"}
            detail={connection.bucket}
          />
        </li>
        <li>
          <Tile
            to="/developers/overview"
            icon={Plug}
            title="Integrations"
            value={keys.filter((key) => keyStatus(key) === "Active").length}
            detail={`Active API keys · ${endpoints.length} webhook endpoints`}
          />
        </li>
        <li>
          <Tile
            to="/workspaces/report"
            icon={BarChart3}
            title="Reports"
            value="All workspaces"
            detail="Combined volume, spending and performance"
          />
        </li>
      </ul>
    </div>
  );
}
