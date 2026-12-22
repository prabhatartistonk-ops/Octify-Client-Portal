import { Fragment, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Modal } from "../../../components/ui/Modal";
import { FixedRules, Section } from "../../workflows/components/builder/parts";
import { RoleModal } from "../components/RoleModal";
import { DEFAULT_ROLES, ENTERPRISE_FEATURES, PERMISSION_GROUPS, PERMISSIONS } from "../data/teamConfig";
import { useTeamContext } from "../hooks/useTeamContext";
import { useTeamStore } from "../stores/useTeamStore";
import { permissionLabel } from "../utils/team";
import { Caption, TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const ROLE_NAMES = Object.keys(DEFAULT_ROLES);

// 13.5 Roles and permissions (PR-036 to PR-038).
export default function RolesPage() {
  const { userId, canManageTeam } = useTeamContext();
  const roles = useTeamStore((state) => state.roles);
  const members = useTeamStore((state) => state.members);
  const deleteRole = useTeamStore((state) => state.deleteRole);
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");
  const usedBy = (id) => members.filter((member) => member.customRole === id && member.status !== "Removed");

  return (
    <div className="flex flex-col gap-5">
      {notice && <Alert tone="success">{notice}</Alert>}

      <Section title="Default roles" description="Every company starts with these. They can't be changed.">
        <div className="-mx-5 -my-4 overflow-x-auto">
          <Table className="w-full min-w-[720px] text-left text-sm">
            <Caption className="sr-only">Actions each default role can take</Caption>
            <THead className="text-xs text-muted">
              <Tr className="border-b border-line">
                <Th scope="col" className="py-3 pr-3 pl-5 font-medium">
                  Action
                </Th>
                {ROLE_NAMES.map((role) => (
                  <Th key={role} scope="col" className="px-2 py-3 text-center font-medium whitespace-nowrap text-ink">
                    {role}
                  </Th>
                ))}
              </Tr>
            </THead>
            <TBody>
              {PERMISSION_GROUPS.map((group) => (
                <Fragment key={group}>
                  <Tr className="bg-surface-muted/50">
                    <Th
                      scope="colgroup"
                      colSpan={ROLE_NAMES.length + 1}
                      className="py-1.5 pl-5 text-xs font-semibold tracking-wide text-muted uppercase"
                    >
                      {group}
                    </Th>
                  </Tr>
                  {PERMISSIONS.filter((item) => item.group === group).map((item) => (
                    <Tr key={item.key} className="border-b border-line last:border-0">
                      <Th scope="row" className="py-2.5 pr-3 pl-5 font-normal text-ink">
                        {item.label}
                        {item.sensitive && <span className="ml-2 text-xs text-warning">Sensitive</span>}
                      </Th>
                      {ROLE_NAMES.map((role) => (
                        <Td key={role} className="px-2 py-2.5 text-center">
                          {DEFAULT_ROLES[role].permissions.includes(item.key) ? (
                            <Check className="mx-auto size-4 text-success" aria-label="Yes" />
                          ) : (
                            <Minus className="mx-auto size-4 text-line-strong" aria-label="No" />
                          )}
                        </Td>
                      ))}
                    </Tr>
                  ))}
                </Fragment>
              ))}
            </TBody>
          </Table>
        </div>
      </Section>

      <Section
        title={
          <span className="flex items-center gap-2">
            Custom roles <Badge tone="brand">Enterprise</Badge>
          </span>
        }
        description="Roles built from the actions above, for jobs the default roles don't fit."
        action={
          canManageTeam &&
          ENTERPRISE_FEATURES && (
            <Button size="sm" onClick={() => setDialog({ type: "edit" })}>
              <Plus className="size-4" aria-hidden="true" />
              Create role
            </Button>
          )
        }
      >
        {roles.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No custom roles yet. Your team uses the default roles.</p>
        ) : (
          <ul className="-mx-5 -my-4 divide-y divide-line">
            {roles.map((role) => (
              <li key={role.id} className="flex flex-wrap items-start gap-4 px-5 py-4">
                <div className="min-w-0 flex-1 basis-72">
                  <p className="font-medium text-ink">{role.name}</p>
                  <p className="text-xs text-muted">
                    Starts from {role.base} · {usedBy(role.id).length}{" "}
                    {usedBy(role.id).length === 1 ? "person" : "people"}
                  </p>
                  {role.description && <p className="mt-1 text-sm text-ink-soft">{role.description}</p>}
                  <ul className="mt-2 flex flex-wrap gap-1">
                    {role.permissions.map((key) => (
                      <li key={key} className="rounded-md bg-surface-muted px-2 py-0.5 text-xs text-ink-soft">
                        {permissionLabel(key)}
                      </li>
                    ))}
                  </ul>
                </div>
                {canManageTeam && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-danger"
                      onClick={() => setDialog({ type: "delete", role })}
                    >
                      Delete
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setDialog({ type: "edit", role })}>
                      Change
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <FixedRules
        title="How access works"
        items={[
          "Menu items and buttons only show for actions a person's role allows.",
          "Viewing a verification record doesn't open identity documents or biometric information. Those are separate actions.",
          "Nobody can raise their own access. Making someone an Admin, or giving a sensitive action, needs a second Admin to approve.",
          "A custom role can't give more than the access of the person who creates it.",
        ]}
      />

      <AnimatePresence>
        {dialog?.type === "edit" && (
          <RoleModal
            role={dialog.role}
            onClose={() => setDialog(null)}
            onSaved={(name) => {
              setNotice(`${name} was saved. People with this role get the change the next time a page loads.`);
              setDialog(null);
            }}
          />
        )}
        {dialog?.type === "delete" && (
          <Modal
            title="Delete this role?"
            description={dialog.role.name}
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  {usedBy(dialog.role.id).length ? "Close" : "Cancel"}
                </Button>
                {!usedBy(dialog.role.id).length && (
                  <Button
                    variant="danger"
                    onClick={() => {
                      deleteRole(dialog.role.id, userId);
                      setNotice(`${dialog.role.name} was deleted.`);
                      setDialog(null);
                    }}
                  >
                    Delete role
                  </Button>
                )}
              </>
            }
          >
            {usedBy(dialog.role.id).length ? (
              <Alert tone="warning">
                {usedBy(dialog.role.id)
                  .map((member) => member.name)
                  .join(", ")}{" "}
                still {usedBy(dialog.role.id).length === 1 ? "has" : "have"} this role. Give them another role first.
              </Alert>
            ) : (
              <p className="text-sm text-ink-soft">
                Nobody has this role. Past activity keeps its name in the audit records.
              </p>
            )}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}
