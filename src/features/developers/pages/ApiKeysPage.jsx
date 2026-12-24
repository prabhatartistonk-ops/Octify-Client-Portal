import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Lock, Plus, Search } from "lucide-react";
import { ActionMenu } from "../../../components/ui/ActionMenu";
import { Button } from "../../../components/ui/Button";
import { SelectBase } from "../../../components/ui/Select";
import { DEMO_WORKSPACES, workspaceName } from "../../../lib/demoData";
import { formatDate } from "../../../lib/formatters";
import { FixedRules } from "../../workflows/components/builder/parts";
import { EnvBadge, KeyStatusBadge } from "../components/DevParts";
import { keyActions, useKeyDialogs } from "../components/KeyDialogs";
import { KEY_STATUSES } from "../data/devConfig";
import { useDevContext } from "../hooks/useDevContext";
import { useDevStore } from "../stores/useDevStore";
import { keyStatus, maskedKey } from "../utils/dev";
import { useListState } from "../../../hooks/useListState";
import { ListError, ListLoading } from "../../../components/ui/ListLoading";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ALL = "all";

/*
  10.2 API keys (PR-219 to PR-222, PR-230): every key with its environment, workspace, permissions, dates
  and status. Secrets are shown once, when made or rotated, and never again.
*/
export default function ApiKeysPage() {
  const { loading, failed, retry } = useListState();
  const navigate = useNavigate();
  const { environment, productionReady, canManage } = useDevContext();
  const keys = useDevStore((state) => state.keys);
  const [filters, setFilters] = useState({ environment, status: ALL, workspace: ALL });
  const [query, setQuery] = useState("");
  const { open, modals } = useKeyDialogs();

  const rows = useMemo(
    () =>
      keys.filter(
        (key) =>
          key.environment === filters.environment &&
          (filters.status === ALL || keyStatus(key) === filters.status) &&
          (filters.workspace === ALL || key.workspace === filters.workspace) &&
          (!query.trim() || `${key.name} ${key.last4}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [keys, filters, query],
  );
  const anyKeys = keys.some((key) => key.environment === filters.environment);
  const lockedProduction = filters.environment === "production" && !productionReady;

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
        <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
          <h2 className="flex flex-1 items-center gap-2.5 text-lg font-semibold">
            <KeyRound className="size-5 text-muted" aria-hidden="true" />
            API keys
            <span className="text-sm font-normal text-muted tabular-nums">{rows.length}</span>
          </h2>
          {canManage && (
            <Button size="sm" onClick={() => open({ type: "form" })}>
              <Plus className="size-4" aria-hidden="true" />
              Create key
            </Button>
          )}
        </header>
        <div role="search" className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-3 sm:px-4">
          <SelectBase
            aria-label="Environment"
            size="sm"
            prefix="Environment"
            options={[
              { value: "sandbox", label: "Sandbox" },
              { value: "production", label: "Production" },
            ]}
            value={filters.environment}
            onChange={(value) => setFilters((current) => ({ ...current, environment: value }))}
            className="w-fit"
            menuClassName="w-44"
          />
          <SelectBase
            aria-label="Status"
            size="sm"
            prefix="Status"
            options={[
              { value: ALL, label: "All" },
              ...Object.keys(KEY_STATUSES).map((value) => ({ value, label: value })),
            ]}
            value={filters.status}
            onChange={(status) => setFilters((current) => ({ ...current, status }))}
            className="w-fit"
            menuClassName="w-44"
          />
          <SelectBase
            aria-label="Workspace"
            size="sm"
            prefix="Workspace"
            options={[
              { value: ALL, label: "All" },
              ...DEMO_WORKSPACES.map((item) => ({ value: item.id, label: item.name })),
            ]}
            value={filters.workspace}
            onChange={(workspace) => setFilters((current) => ({ ...current, workspace }))}
            className="w-fit"
            menuClassName="w-56"
          />
          <label className="relative w-full sm:ml-auto sm:w-56">
            <span className="sr-only">Search keys</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name or last 4 characters"
              className="h-9 w-full rounded-full border border-line-strong bg-(--field-bg) pr-4 pl-10 text-sm text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fg"
            />
          </label>
        </div>

        {loading ? (
          <ListLoading label="Loading API keys" />
        ) : failed ? (
          <ListError what="API keys" onRetry={retry} />
        ) : lockedProduction ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Lock className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">Production keys aren't available yet</p>
            <p className="max-w-sm text-sm text-muted">
              They can be created once your company reaches Production Active.
            </p>
            <Link to="/onboarding" className="text-sm font-semibold text-brand-fg hover:underline">
              Check onboarding
            </Link>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <KeyRound className="size-6 text-muted" aria-hidden="true" />
            <p className="font-semibold">{anyKeys ? "No keys match these filters" : "No API keys yet"}</p>
            <p className="max-w-sm text-sm text-muted">
              {anyKeys
                ? "Try another status or workspace."
                : "Create a key for each system that calls the Octify API. The secret is shown once."}
            </p>
            {!anyKeys && canManage && (
              <Button size="sm" className="mt-2" onClick={() => open({ type: "form" })}>
                <Plus className="size-4" aria-hidden="true" />
                Create your first key
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-left text-sm md:min-w-[920px]">
              <THead className="text-xs whitespace-nowrap text-muted">
                <Tr className="border-b border-line">
                  <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                    Key
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Workspace
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium lg:table-cell">
                    Permissions
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Created
                  </Th>
                  <Th scope="col" className="hidden px-3 py-3 font-medium md:table-cell">
                    Expires
                  </Th>
                  <Th scope="col" className="px-3 py-3 font-medium">
                    Status
                  </Th>
                  <Th scope="col" className="py-3 pr-5 pl-3">
                    <span className="sr-only">Actions</span>
                  </Th>
                </Tr>
              </THead>
              <TBody className="divide-y divide-line">
                {rows.map((key) => {
                  const status = keyStatus(key);
                  return (
                    <Tr
                      key={key.id}
                      cardHref={`/developers/keys/${key.id}`}
                      onClick={() => navigate(`/developers/keys/${key.id}`)}
                      className={`cursor-pointer transition-colors hover:bg-surface-muted/50 ${["Revoked", "Expired"].includes(status) ? "text-muted" : ""}`}
                    >
                      <Td className="py-3 pr-3 pl-5">
                        <Link
                          to={`/developers/keys/${key.id}`}
                          onClick={(event) => event.stopPropagation()}
                          className="flex items-center gap-2 font-semibold text-ink hover:underline"
                        >
                          {key.name}
                          {key.ipRanges.length > 0 && (
                            <Lock className="size-3.5 text-muted" aria-label="Limited to some IP addresses" />
                          )}
                        </Link>
                        <span className="mt-0.5 block font-mono text-xs text-muted">{maskedKey(key)}</span>
                      </Td>
                      <Td className="hidden px-3 py-3 text-ink-soft md:table-cell">
                        {workspaceName(key.workspace)}
                        <span className="mt-1 block">
                          <EnvBadge environment={key.environment} />
                        </span>
                      </Td>
                      <Td className="hidden px-3 py-3 text-ink-soft lg:table-cell">{key.permissions.length} of 7</Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {formatDate(key.createdAt)}
                      </Td>
                      <Td className="hidden px-3 py-3 whitespace-nowrap text-ink-soft md:table-cell">
                        {key.revokedAt ? "—" : key.expiresAt ? formatDate(key.expiresAt) : "Never"}
                      </Td>
                      <Td className="px-3 py-3">
                        <KeyStatusBadge status={status} />
                      </Td>
                      <Td className="py-3 pr-5 pl-3 text-right" onClick={(event) => event.stopPropagation()}>
                        <ActionMenu
                          label={`Actions for ${key.name}`}
                          items={keyActions(key, open, navigate, canManage)}
                        />
                      </Td>
                    </Tr>
                  );
                })}
              </TBody>
            </Table>
          </div>
        )}
      </section>

      <FixedRules
        title="Keep keys safe"
        items={[
          "A secret is shown once, when it's made or rotated. Octify can't show it again",
          "Sandbox keys can't reach production, and production keys can't reach sandbox",
          "Keep keys on your server. Browser and mobile apps use a short-lived session credential",
          "Revoked keys stop working at once. Keys about to expire also show on the Dashboard",
        ]}
      />
      {modals}
    </div>
  );
}
