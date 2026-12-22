import { useState } from "react";
import { History, Undo2, Upload } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Badge } from "../../../components/ui/Badge";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { PageHeader } from "../../../components/ui/PageHeader";
import { SelectBase, Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { formatDateTime } from "../../../lib/formatters";
import { useAuthStore } from "../../auth/stores/useAuthStore";
import { useTeamStore } from "../../team/stores/useTeamStore";
import { CheckGroup, FixedRules, Section, Segmented } from "../../workflows/components/builder/parts";
import { ColourField, LogoField, RequiredText } from "../components/BrandFields";
import { BrandPreview } from "../components/BrandPreview";
import { DomainSection } from "../components/DomainSection";
import {
  COMPLETION_STATES,
  LANGUAGES,
  LIMITS,
  PREVIEW_SCREENS,
  REQUIRED_CANCELLED_TEXT,
  REQUIRED_SCREEN_TEXT,
  REQUIRED_WELCOME_TEXT,
} from "../data/brandingConfig";
import { useBrandingStore } from "../stores/useBrandingStore";
import { brandingErrors, changedFields } from "../utils/branding";

const EDITORS = ["Admin", "Manager"];

/*
  13.7 Branding (PR-287 to PR-292). Changes are kept as a draft, previewed on the right, and reach customers only
  when published. Required privacy and security text is always shown and can't be edited.
*/
export default function BrandingPage() {
  const user = useAuthStore((state) => state.user);
  const canEdit = EDITORS.includes(user?.role);
  const draft = useBrandingStore((state) => state.draft);
  const published = useBrandingStore((state) => state.published);
  const versions = useBrandingStore((state) => state.versions);
  const domain = useBrandingStore((state) => state.domain);
  const setDraft = useBrandingStore((state) => state.setDraft);
  const discard = useBrandingStore((state) => state.discard);
  const publish = useBrandingStore((state) => state.publish);
  const members = useTeamStore((state) => state.members);
  const [view, setView] = useState("draft");
  const [screen, setScreen] = useState("welcome");
  const [dialog, setDialog] = useState(null);
  const [notice, setNotice] = useState("");

  const changes = changedFields(published, draft);
  const errors = brandingErrors(draft);
  const hasErrors = Object.keys(errors).length > 0;
  const who = (id) => members.find((member) => member.id === id)?.name ?? "your team";
  const setCompletion = (key, value) => setDraft({ completion: { ...draft.completion, [key]: value } });
  const setRedirect = (key, value) => setDraft({ redirects: { ...draft.redirects, [key]: value } });

  return (
    <>
      <PageHeader
        title="Branding"
        description="How the verification screens look to your customers: logo, colours, messages, languages, domain and where customers go at the end."
      />

      <section className="sticky top-14 z-10 mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface/95 px-5 py-3 backdrop-blur lg:top-2">
        <div className="min-w-0 flex-1 basis-60 text-sm">
          <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
            Version {versions[0].version} is live
            {changes.length > 0 && <Badge tone="warning">Unpublished changes</Badge>}
          </p>
          <p className="text-xs text-muted">
            Published {formatDateTime(versions[0].publishedAt)} by {who(versions[0].publishedBy)}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setDialog("history")}>
          <History className="size-4" aria-hidden="true" />
          History
        </Button>
        {canEdit && (
          <>
            <Button size="sm" variant="outline" disabled={!changes.length} onClick={() => setDialog("discard")}>
              <Undo2 className="size-4" aria-hidden="true" />
              Discard
            </Button>
            <Button size="sm" disabled={!changes.length} onClick={() => setDialog("publish")}>
              <Upload className="size-4" aria-hidden="true" />
              Publish
            </Button>
          </>
        )}
      </section>

      {!canEdit && (
        <div className="mb-5">
          <Alert tone="info">You can view branding. Only Admins and Managers can change it.</Alert>
        </div>
      )}
      {notice && (
        <div className="mb-5">
          <Alert tone="success">{notice}</Alert>
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex min-w-0 flex-col gap-5">
          <Section title="Logo and colours">
            <div className="flex flex-col gap-6">
              <LogoField logo={draft.logo} onChange={(logo) => setDraft({ logo })} disabled={!canEdit} />
              <div className="grid gap-6 lg:grid-cols-2">
                <ColourField
                  label="Primary colour"
                  hint="Buttons and progress. Button text switches to white or black, whichever is easier to read."
                  value={draft.primary}
                  onChange={(primary) => setDraft({ primary })}
                  error={errors.primary}
                  disabled={!canEdit}
                />
                <ColourField
                  label="Secondary colour"
                  hint="Links and highlights, shown on white."
                  value={draft.secondary}
                  onChange={(secondary) => setDraft({ secondary })}
                  against="#ffffff"
                  error={errors.secondary}
                  disabled={!canEdit}
                />
              </div>
            </div>
          </Section>

          <Section
            title="Messages"
            description="Company-wide text. A workflow can replace these under Customer screens."
          >
            <fieldset disabled={!canEdit} className="flex flex-col gap-5">
              <div onFocus={() => setScreen("welcome")}>
                <Input
                  label="Welcome title"
                  required
                  maxLength={LIMITS.welcomeTitle}
                  value={draft.welcomeTitle}
                  onChange={(event) => setDraft({ welcomeTitle: event.target.value })}
                  error={errors.welcomeTitle}
                />
              </div>
              <div onFocus={() => setScreen("welcome")}>
                <Textarea
                  label="Welcome message"
                  maxLength={LIMITS.welcomeMessage}
                  rows={3}
                  value={draft.welcomeMessage}
                  onChange={(event) => setDraft({ welcomeMessage: event.target.value })}
                />
                <RequiredText>{REQUIRED_WELCOME_TEXT}</RequiredText>
              </div>
              {Object.entries(COMPLETION_STATES).map(([key, item]) => (
                <div key={key} onFocus={() => setScreen(key)}>
                  <Textarea
                    label={`${item.label} screen`}
                    hint={`Title: "${item.title}". Leave empty to show only the standard text.`}
                    maxLength={LIMITS.completion}
                    rows={2}
                    value={draft.completion[key]}
                    onChange={(event) => setCompletion(key, event.target.value)}
                  />
                  <RequiredText>{REQUIRED_SCREEN_TEXT[key]}</RequiredText>
                </div>
              ))}
              <div onFocus={() => setScreen("cancelled")}>
                <Textarea
                  label="Cancelled screen"
                  maxLength={LIMITS.cancelled}
                  rows={2}
                  value={draft.cancelled}
                  onChange={(event) => setDraft({ cancelled: event.target.value })}
                />
                <RequiredText>{REQUIRED_CANCELLED_TEXT}</RequiredText>
              </div>
            </fieldset>
          </Section>

          <Section
            title="Languages"
            description="Customers can switch between these. Your messages are shown as written; standard text is translated by Octify."
          >
            <div className="flex flex-col gap-5">
              <CheckGroup
                label="Supported languages"
                options={LANGUAGES}
                values={draft.languages}
                onChange={(languages) => setDraft({ languages })}
                disabled={!canEdit}
              />
              {errors.languages && <p className="-mt-3 text-xs font-medium text-danger">{errors.languages}</p>}
              <div className="max-w-xs">
                <Select
                  label="Default language"
                  hint="Used when the customer's phone language isn't supported."
                  options={draft.languages.map((value) => ({ value, label: value }))}
                  value={draft.defaultLanguage}
                  onChange={(defaultLanguage) => setDraft({ defaultLanguage })}
                  error={errors.defaultLanguage}
                  disabled={!canEdit}
                />
              </div>
            </div>
          </Section>

          <DomainSection canEdit={canEdit} userId={user?.id} />

          <Section
            title="Where customers go at the end"
            description="Approved addresses only. A workflow can set its own."
          >
            <fieldset disabled={!canEdit} className="grid gap-5 lg:grid-cols-2">
              <Input
                label="After finishing"
                type="url"
                placeholder="https://"
                value={draft.redirects.completion}
                onChange={(event) => setRedirect("completion", event.target.value)}
                error={errors.redirect_completion}
                hint="Leave empty to show the completion screen only."
              />
              <Input
                label="After cancelling"
                type="url"
                placeholder="https://"
                value={draft.redirects.cancellation}
                onChange={(event) => setRedirect("cancellation", event.target.value)}
                error={errors.redirect_cancellation}
              />
            </fieldset>
          </Section>

          <FixedRules
            title="What branding can't change"
            items={[
              "Privacy and security notices are always shown, under your own messages.",
              "Colours must keep text readable. Hard-to-read colours can't be published.",
              "Buttons, error messages and keyboard and screen reader support stay as they are.",
              "Redirect addresses must use https:// and can't carry personal details.",
            ]}
          />
        </div>

        <aside
          className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 xl:sticky xl:top-24"
          aria-label="Preview"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-ink">Preview</h2>
            <Segmented
              label="Version"
              group="brand-version"
              options={[
                { value: "draft", label: "Draft" },
                { value: "published", label: "Live" },
              ]}
              value={view}
              onChange={setView}
            />
          </div>
          <SelectBase
            aria-label="Screen"
            size="sm"
            prefix="Screen"
            options={PREVIEW_SCREENS}
            value={screen}
            onChange={setScreen}
            menuClassName="w-full"
          />
          <BrandPreview brand={view === "draft" ? draft : published} screen={screen} domain={domain} />
          {view === "draft" && hasErrors && (
            <p className="text-center text-xs text-danger">Fix the highlighted fields before publishing.</p>
          )}
        </aside>
      </div>

      <AnimatePresence>
        {dialog === "publish" && (
          <Modal
            title={hasErrors ? "Fix these first" : "Publish branding?"}
            description={
              hasErrors
                ? "These would make the screens hard to use, so they can't go live."
                : `Becomes version ${versions[0].version + 1}. New sessions use it straight away.`
            }
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  {hasErrors ? "Close" : "Cancel"}
                </Button>
                {!hasErrors && (
                  <Button
                    onClick={() => {
                      publish(user.id);
                      setNotice(
                        `Version ${versions[0].version + 1} is live. Sessions already in progress keep the old look.`,
                      );
                      setView("published");
                      setDialog(null);
                    }}
                  >
                    Publish
                  </Button>
                )}
              </>
            }
          >
            <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-ink-soft">
              {hasErrors
                ? Object.values(errors).map((text) => <li key={text}>{text}</li>)
                : changes.map((text) => <li key={text}>{text}</li>)}
            </ul>
          </Modal>
        )}
        {dialog === "discard" && (
          <Modal
            title="Discard your changes?"
            description="The draft goes back to the live version."
            size="sm"
            onClose={() => setDialog(null)}
            footer={
              <>
                <Button variant="outline" onClick={() => setDialog(null)}>
                  Keep editing
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    discard();
                    setNotice("Changes discarded.");
                    setDialog(null);
                  }}
                >
                  Discard
                </Button>
              </>
            }
          >
            <p className="text-sm text-ink-soft">Changed: {changes.join(", ")}.</p>
          </Modal>
        )}
        {dialog === "history" && (
          <Modal
            title="Published versions"
            onClose={() => setDialog(null)}
            footer={
              <Button variant="outline" onClick={() => setDialog(null)}>
                Close
              </Button>
            }
          >
            <ol className="flex flex-col divide-y divide-line">
              {versions.map((item) => (
                <li key={item.version} className="py-3 text-sm">
                  <p className="font-medium text-ink">
                    Version {item.version}
                    {item.version === versions[0].version && (
                      <Badge tone="success" className="ml-2">
                        Live
                      </Badge>
                    )}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDateTime(item.publishedAt)} by {who(item.publishedBy)} ·{" "}
                    {item.changes.join(", ") || "No changes"}
                  </p>
                </li>
              ))}
            </ol>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
