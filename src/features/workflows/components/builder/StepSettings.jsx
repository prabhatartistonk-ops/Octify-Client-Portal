import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { Select } from "../../../../components/ui/Select";
import { marketName, marketOf } from "../../data/markets";
import {
  ADDRESS_DOCUMENTS,
  CODE_LIMITS,
  CONSENT_NOTICES,
  DEVICE_SIGNALS,
  LANGUAGES,
  LIVENESS_ACTIONS,
  OCR_FIELDS,
  RETRIES,
  STEP_LIBRARY,
  STEP_LIMITS,
  STEP_MODES,
  THRESHOLDS,
} from "../../data/workflowsConfig";
import { defaultSettings } from "../../data/workflowsDemo";
import { useVideoSettings } from "../../stores/useVideoStore";
import { QuestionnaireBuilder } from "./QuestionnaireBuilder";
import { CheckGroup, FixedRules, NumberField, Segmented, Switch } from "./parts";
import { STEP_ICONS } from "./stepIcons";

const MODE_TEXT = {
  Mandatory: "Every customer must complete it. It can't be skipped.",
  Optional: "The customer can skip it.",
  Conditional: "Only shown when a rule on the Rules tab adds it.",
};

const RISK_HANDLING = [
  { value: "flag", label: "Allow and flag as a risk" },
  { value: "block", label: "Don't accept them" },
];

/*
  Settings of the selected step (section 8, PR-047, PR-049). Only what the PRD marks as configurable can be
  changed; the rest of the step's behaviour is fixed by the platform and listed under "What the customer gets".
  Thresholds and retries are the same values as on the Rules and Retries tabs.
*/
export function StepSettings({ entry, config, issues, readOnly, onChange, onConfigChange, onGoTo }) {
  const info = STEP_LIBRARY[entry.key];
  const Icon = STEP_ICONS[entry.key];
  const settings = { ...defaultSettings(entry.key), ...entry.settings };
  const set = (patch) => onChange({ ...entry, settings: { ...settings, ...patch } });
  const consentLanguages = config.steps.find((item) => item.key === "consent")?.settings.languages ?? ["English"];

  const threshold = (key, hint) => {
    const limit = THRESHOLDS[key];
    const value = config.thresholds[key];
    return (
      <NumberField
        label={limit.label}
        unit={limit.unit.trim() || undefined}
        min={limit.min}
        max={limit.max}
        step={limit.step}
        value={value}
        disabled={readOnly}
        error={
          value == null || value < limit.min || value > limit.max
            ? `Between ${limit.min} and ${limit.max}${limit.unit}.`
            : null
        }
        hint={hint ?? `${limit.text} Platform minimum ${limit.min}${limit.unit}.`}
        onChange={(next) => onConfigChange({ ...config, thresholds: { ...config.thresholds, [key]: next } })}
      />
    );
  };
  const retry = (key, label) => {
    const limit = RETRIES[key];
    const value = config.retries[key];
    return (
      <NumberField
        label={label ?? `${limit.label} retries`}
        unit="tries"
        min={1}
        max={limit.max}
        value={value}
        disabled={readOnly}
        error={value == null || value < 1 || value > limit.max ? `Between 1 and ${limit.max}.` : null}
        hint={`Up to ${limit.max}. Never unlimited.`}
        onChange={(next) => onConfigChange({ ...config, retries: { ...config.retries, [key]: next } })}
      />
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-fg">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="font-semibold text-ink">{info.label}</h3>
          <p className="text-sm text-muted">{info.text}</p>
        </div>
      </div>

      {issues.length > 0 && (
        <ul className="flex flex-col gap-1.5 rounded-xl border border-danger/25 bg-danger-soft px-3.5 py-3 text-sm text-danger">
          {issues.map((issue) => (
            <li key={issue.message}>{issue.message}</li>
          ))}
        </ul>
      )}

      <div>
        <p className="mb-2 text-sm font-medium text-ink">Requirement</p>
        {info.platform ? (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Lock className="size-4" aria-hidden="true" />
            Mandatory. Required by the platform, so it can't be removed or skipped.
          </p>
        ) : (
          <>
            <Segmented
              label="Requirement"
              group={`mode-${entry.key}`}
              options={STEP_MODES.map((mode) => ({ value: mode, label: mode }))}
              value={entry.mode}
              onChange={(mode) => onChange({ ...entry, mode })}
              disabled={readOnly}
            />
            <p className="mt-2 text-xs text-muted">
              {MODE_TEXT[entry.mode]}{" "}
              {entry.mode === "Conditional" && (
                <button
                  type="button"
                  onClick={() => onGoTo("rules")}
                  className="font-semibold text-brand-fg hover:underline"
                >
                  Open rules
                </button>
              )}
            </p>
          </>
        )}
      </div>

      <fieldset disabled={readOnly} className="flex flex-col gap-5 border-t border-line pt-5">
        <legend className="sr-only">Step settings</legend>
        <Fields
          entry={entry}
          settings={settings}
          set={set}
          config={config}
          languages={consentLanguages}
          readOnly={readOnly}
          onGoTo={onGoTo}
          threshold={threshold}
          retry={retry}
        />
      </fieldset>
    </div>
  );
}

function GoTo({ tab, children, onGoTo }) {
  return (
    <button type="button" onClick={() => onGoTo(tab)} className="font-semibold text-brand-fg hover:underline">
      {children}
    </button>
  );
}

function CodeFields({ settings, set }) {
  return (
    <div className="grid gap-4">
      {Object.entries(CODE_LIMITS).map(([key, limit]) => {
        const value = settings[key];
        return (
          <NumberField
            key={key}
            label={limit.label}
            unit={limit.unit}
            min={limit.min}
            max={limit.max}
            value={value}
            error={
              value == null || value < limit.min || value > limit.max ? `Between ${limit.min} and ${limit.max}.` : null
            }
            onChange={(next) => set({ [key]: next })}
          />
        );
      })}
    </div>
  );
}

function Fields({ entry, settings, set, config, languages, readOnly, onGoTo, threshold, retry }) {
  const videoSettings = useVideoSettings();
  const keys = config.steps.map((item) => item.key);
  switch (entry.key) {
    case "consent":
      return (
        <>
          <Select
            label="Privacy notice"
            name="notice"
            options={CONSENT_NOTICES.map((value) => ({ value, label: value }))}
            value={settings.notice}
            onChange={(notice) => set({ notice })}
            hint="Customers accept this before anything is captured. Their acceptance is recorded."
          />
          <CheckGroup
            label="Languages offered"
            options={LANGUAGES}
            values={settings.languages}
            onChange={(next) => set({ languages: next })}
          />
          <FixedRules
            title="What the customer gets"
            items={[
              "What is collected and why, including biometric data",
              "How long data is kept, where it's stored and their privacy rights",
              "Nothing that needs consent starts until they agree",
            ]}
          />
        </>
      );

    case "document":
      return (
        <>
          <p className="text-sm text-ink-soft">
            Accepted documents and versions are set on{" "}
            <GoTo tab="countries" onGoTo={onGoTo}>
              Countries and documents
            </GoTo>
            . Required sides follow each document's rules.
          </p>
          <Switch
            label="Automatic capture"
            hint="Takes the photo as soon as the document is sharp and fully in view."
            checked={settings.autoCapture}
            onChange={(autoCapture) => set({ autoCapture })}
            disabled={readOnly}
          />
          <Switch
            label="Let customers take the photo themselves"
            hint="A manual capture button, shown only if automatic capture doesn't work."
            checked={settings.manualFallback}
            onChange={(manualFallback) => set({ manualFallback })}
            disabled={readOnly || !settings.autoCapture}
          />
          {retry("document", "Capture retries")}
          <Select
            label="When the document has expired"
            name="expired"
            options={[
              { value: "reject", label: "Reject the verification" },
              { value: "review", label: "Send to manual review" },
            ]}
            value={settings.expired}
            onChange={(expired) => set({ expired })}
            hint="Expired documents are never approved automatically."
          />
          {threshold(
            "documentValidityDays",
            "The document must stay valid at least this long. Country rules and platform policy also apply.",
          )}
          <FixedRules
            title="What the customer gets"
            items={[
              "Live camera only. Gallery uploads are blocked",
              "Guidance for alignment, edges, front and back, light and distance",
              "Checks for blur, poor light, glare, cropping, missing corners, orientation, low resolution, obstruction and movement",
              "A warning if the document type or side is wrong, repeated or missing",
              "Clear feedback with Retake and Continue",
            ]}
          />
          <FixedRules
            title="Authenticity checks"
            items={[
              "Layout, text, fonts, number format, dates and photo",
              "Security features where the document supports them",
              "Screen, printed copy and tampering detection. These lower risk but are never guaranteed",
              "If something looks suspicious the customer can still finish; your decision rules then apply and they aren't told what was found",
            ]}
          />
        </>
      );

    case "ocr":
      return (
        <>
          <CheckGroup
            label="Required fields"
            options={OCR_FIELDS}
            values={settings.required}
            onChange={(required) =>
              set({ required, optional: settings.optional.filter((item) => !required.includes(item)) })
            }
            columns={1}
          />
          <CheckGroup
            label="Optional fields"
            options={OCR_FIELDS.filter((field) => !settings.required.includes(field))}
            values={settings.optional}
            onChange={(optional) => set({ optional })}
            columns={1}
          />
          <p className="text-xs text-muted">Collect only the fields you need for this purpose.</p>
          {threshold("ocrConfidence")}
          <Select
            label="When OCR can't read the document"
            name="ocrFailure"
            options={[
              { value: "recapture", label: "Ask the customer to capture it again" },
              { value: "review", label: "Send to manual review" },
            ]}
            value={settings.onFailure}
            onChange={(onFailure) => set({ onFailure })}
            hint="OCR never fills in data it couldn't read."
          />
          <FixedRules
            title="Checks on the extracted data"
            items={[
              "Date and number formats, required fields, expiry and dates that make sense",
              "Country rules and MRZ check digits",
              "Differences between the front and back are flagged",
              "Original values are kept. Reviewers' corrections need a reason and are recorded",
            ]}
          />
        </>
      );

    case "government": {
      const accepted = config.countries.map((code) => ({
        code,
        offered: marketOf(code)?.services.includes("government"),
        documents: (config.documents[code] ?? []).filter((id) =>
          marketOf(code)
            ?.documents.find((item) => item.id === id)
            ?.methods.includes("Government database"),
        ),
      }));
      return (
        <>
          <div>
            <p className="text-sm font-medium text-ink">Where it's available</p>
            <ul className="mt-2 flex flex-col gap-1.5 text-sm">
              {accepted.map((item) => (
                <li key={item.code} className="flex items-center justify-between gap-3">
                  <span className="text-ink">{marketName(item.code)}</span>
                  <span className={item.offered && item.documents.length ? "text-success" : "text-muted"}>
                    {item.offered && item.documents.length
                      ? item.documents
                          .map((id) => marketOf(item.code).documents.find((doc) => doc.id === id).label)
                          .join(", ")
                      : "Not available"}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-muted">
              Depends on the country, document, provider, your eligibility and the customer's authorisation.
            </p>
          </div>
          <Switch
            label="Ask the customer to authorise the check"
            hint="Required by law for this source, so it can't be turned off."
            checked
            onChange={() => {}}
            disabled
          />
          <CheckGroup
            label="Details to match"
            options={["Full name", "Date of birth", "Address", "Document number"]}
            values={settings.matchFields}
            onChange={(matchFields) => set({ matchFields })}
          />
          <Select
            label="If the service doesn't respond"
            name="govFailure"
            options={[
              { value: "review", label: "Retry, then send to manual review" },
              { value: "continue", label: "Retry, then continue and mark as Not checked" },
            ]}
            value={settings.onFailure}
            onChange={(onFailure) => set({ onFailure })}
            hint="A failure is recorded and is never reported as a match."
          />
          <FixedRules
            title="How results are shown"
            items={[
              "Status, matched and mismatched details, provider reference, time and method",
              "Only the details needed are sent, through authorised integrations",
              "Kept apart from image analysis and OCR. An image check is never called an official match",
            ]}
          />
        </>
      );
    }

    case "liveness":
      return (
        <>
          <Select
            label="Method"
            name="livenessMethod"
            options={[
              { value: "Active", label: "Active", description: "The customer follows simple actions" },
              { value: "Passive", label: "Passive", description: "Checked from a short selfie, no actions" },
            ]}
            value={settings.method}
            onChange={(method) =>
              set({
                method,
                actions: method === "Passive" ? [] : settings.actions.length ? settings.actions : ["Blink"],
              })
            }
            hint="Passive liveness is used where available for the customer's device."
          />
          {settings.method === "Active" && (
            <CheckGroup
              label="Actions"
              options={LIVENESS_ACTIONS}
              values={settings.actions}
              onChange={(actions) => set({ actions })}
            />
          )}
          {settings.method === "Active" && (
            <Select
              label="If the customer can't do these actions"
              name="livenessAlternative"
              options={[
                { value: "passive", label: "Offer passive liveness instead" },
                { value: "review", label: "Send to manual review" },
              ]}
              value={settings.alternative}
              onChange={(alternative) => set({ alternative })}
            />
          )}
          {threshold("livenessConfidence")}
          {retry("liveness")}
          <FixedRules
            title="What's checked"
            items={[
              "Live camera only. No gallery uploads",
              "Face quality: light, position, size and obstruction",
              "Photos, screens, videos, masks, edited media and deepfakes",
              "Virtual cameras and injected media, where supported",
              "Customers can retry for light, position or camera problems",
            ]}
          />
        </>
      );

    case "face":
      return (
        <>
          <Select
            label="Compare the live face with"
            name="faceReference"
            options={[
              { value: "document", label: "Photo on the identity document" },
              {
                value: "government",
                label: "Photo from the government record",
                description: keys.includes("government")
                  ? "Where the source provides one"
                  : "Add the Government database step first",
                disabled: !keys.includes("government"),
              },
            ]}
            value={settings.reference}
            onChange={(reference) => set({ reference })}
          />
          {threshold(
            "faceMatch",
            "Can't go below the platform minimum of 0.7. The score is a model result, not a probability.",
          )}
          {retry("face")}
          <Select
            label="If an image isn't usable"
            name="faceUnsuitable"
            options={[
              { value: "recapture", label: "Ask the customer for a new selfie" },
              { value: "review", label: "Send to manual review" },
            ]}
            value={settings.unsuitable}
            onChange={(unsuitable) => set({ unsuitable })}
          />
          <FixedRules
            title="Possible outcomes"
            items={[
              "Match, No Match, Uncertain, Unable to Process or Manual Review Required",
              "What each leads to is set on the Rules tab",
              "Reviewers see faces only if their role allows it, and every view is recorded",
            ]}
          />
        </>
      );

    case "email":
      return (
        <>
          <Select
            label="How the address is confirmed"
            name="emailMethod"
            options={[
              { value: "One-time code", label: "One-time code" },
              { value: "Magic link", label: "Secure link in the email" },
            ]}
            value={settings.method}
            onChange={(method) => set({ method })}
          />
          <CodeFields settings={settings} set={set} />
          {retry("email", "Wrong codes allowed")}
          <Select
            label="Disposable email addresses"
            name="disposable"
            options={RISK_HANDLING}
            value={settings.disposable}
            onChange={(disposable) => set({ disposable })}
          />
          <FixedRules
            title="Good to know"
            items={[
              "The format is checked before a code is sent",
              "Codes are single use and never appear in logs",
              "This proves the customer controls the address, not who they are",
            ]}
          />
        </>
      );

    case "phone":
      return (
        <>
          <Select
            label="How the code is sent"
            name="phoneChannel"
            options={[
              { value: "SMS", label: "SMS" },
              {
                value: "Approved app",
                label: "Other approved channel",
                description: "Where approved for the customer's country",
              },
            ]}
            value={settings.channel}
            onChange={(channel) => set({ channel })}
          />
          <CodeFields settings={settings} set={set} />
          {retry("phone", "Wrong codes allowed")}
          <Select
            label="Virtual or temporary numbers"
            name="virtual"
            options={RISK_HANDLING}
            value={settings.virtual}
            onChange={(virtual) => set({ virtual })}
          />
          <FixedRules
            title="Good to know"
            items={[
              "Collected with a country code; code, format, destination and length are checked",
              "Codes are temporary and single use",
              "This proves the customer controls the number, not who they are",
            ]}
          />
        </>
      );

    case "device":
      return (
        <>
          <CheckGroup
            label="Signals that count toward the risk score"
            options={DEVICE_SIGNALS}
            values={settings.signals}
            onChange={(signals) => set({ signals })}
            columns={1}
          />
          <FixedRules
            title="How results are shown"
            items={[
              "Device, browser, app or SDK and screen, where permitted",
              "IP, approximate location, provider, network type and reputation",
              "Each signal has a reason, split into confirmed, estimated, possibly suspicious and not available",
              "A VPN, a shared device or a different location alone is never proof of fraud",
            ]}
          />
        </>
      );

    case "questionnaire":
      return (
        <QuestionnaireBuilder
          questions={settings.questions}
          languages={languages}
          onChange={(questions) => set({ questions })}
          disabled={readOnly}
        />
      );

    case "age": {
      const limits = STEP_LIMITS.age;
      return (
        <>
          <NumberField
            label="Minimum age"
            unit="years"
            min={limits.minimumAge.min}
            max={limits.minimumAge.max}
            value={settings.minimumAge}
            onChange={(minimumAge) => set({ minimumAge })}
          />
          <NumberField
            label="Difference allowed"
            unit="years"
            min={limits.allowedGap.min}
            max={limits.allowedGap.max}
            value={settings.allowedGap}
            onChange={(allowedGap) => set({ allowedGap })}
            hint="Between the estimate and the age on the document."
          />
          <Select
            label="When the difference is larger"
            name="ageGap"
            options={[
              { value: "review", label: "Send to manual review" },
              { value: "document", label: "Ask for another identity document" },
            ]}
            value={settings.onGap}
            onChange={(onGap) => set({ onGap })}
          />
          <FixedRules
            title="Good to know"
            items={[
              "Estimated from the selfie and compared with the date of birth on the document",
              "Always labelled as an estimate. It never replaces the date of birth or proves legal age",
            ]}
          />
        </>
      );
    }

    case "address": {
      const limits = STEP_LIMITS.address;
      return (
        <>
          <CheckGroup
            label="Accepted documents"
            options={ADDRESS_DOCUMENTS}
            values={settings.documents}
            onChange={(documents) => set({ documents })}
            columns={1}
          />
          <NumberField
            label="Document issued within"
            unit="months"
            min={limits.maxAgeMonths.min}
            max={limits.maxAgeMonths.max}
            value={settings.maxAgeMonths}
            onChange={(maxAgeMonths) => set({ maxAgeMonths })}
          />
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-ink">How customers send it</p>
            <Switch
              label="Camera capture"
              checked={settings.capture}
              onChange={(capture) => set({ capture })}
              disabled={readOnly}
            />
            <Switch
              label="File upload"
              hint="PDF or photo. Allowed here because these aren't identity documents."
              checked={settings.upload}
              onChange={(upload) => set({ upload })}
              disabled={readOnly}
            />
          </div>
          <FixedRules
            title="How it's checked"
            items={[
              "Reads the name, address, date, issuer and document type",
              "Name matching allows formatting differences and flags real mismatches",
              "Address matching follows the country's address format",
              "Quality, type, date, edits and missing details are checked",
              "An uncertain result is never shown as confirmed residency",
            ]}
          />
        </>
      );
    }

    case "kyb":
      return (
        <>
          <CheckGroup
            label="Business details to collect"
            options={[
              "Registered name",
              "Registration number",
              "Jurisdiction",
              "Registered address",
              "Date of incorporation",
            ]}
            values={settings.fields}
            onChange={(fields) => set({ fields })}
          />
          <Switch
            label="Trace owners through other companies"
            checked={settings.ownershipChecks}
            onChange={(ownershipChecks) => set({ ownershipChecks })}
            disabled={readOnly}
          />
          <Switch
            label="Check each representative's authority"
            hint="Checked separately from their identity."
            checked
            onChange={() => {}}
            disabled
          />
          <p className="text-xs text-muted">
            Cases appear in{" "}
            <Link to="/verifications/business" className="font-semibold text-brand-fg hover:underline">
              Business verifications
            </Link>
            .
          </p>
        </>
      );

    case "video": {
      const offered = videoSettings.enabled ? videoSettings.agents : "none";
      return (
        <>
          {!videoSettings.enabled && (
            <p className="rounded-xl bg-warning-soft px-3.5 py-3 text-sm text-warning">
              Scheduled Video KYC is switched off for your company. Turn it on in{" "}
              <Link to="/workflows/video-kyc" className="font-semibold underline">
                Video KYC settings
              </Link>
              .
            </p>
          )}
          <Select
            label="Who runs the call"
            name="videoAgents"
            options={[
              { value: "ai", label: "AI agent", disabled: !["ai", "both"].includes(offered) },
              { value: "human", label: "Your agents", disabled: !["human", "both"].includes(offered) },
              { value: "both", label: "Customer chooses", disabled: offered !== "both" },
            ]}
            value={settings.agents}
            onChange={(agents) => set({ agents })}
            hint="Only options switched on in Video KYC settings can be chosen."
          />
          <Switch
            label="Offer a booking after an automated rejection"
            hint={
              videoSettings.fallback
                ? "Only when an agent has a free slot."
                : "Turn on fallback in Video KYC settings first."
            }
            checked={settings.fallback && videoSettings.fallback}
            onChange={(fallback) => set({ fallback })}
            disabled={readOnly || !videoSettings.fallback}
          />
          <Switch
            label="Record the full call"
            hint="Off unless this workflow requires a recording."
            checked={settings.recording}
            onChange={(recording) => set({ recording })}
            disabled={readOnly}
          />
        </>
      );
    }

    default:
      return null;
  }
}
