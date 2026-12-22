import { useState } from "react";
import { Link } from "react-router-dom";
import { EyeOff, Fingerprint, ShieldCheck } from "lucide-react";
import { SelectBase } from "../../../components/ui/Select";
import { getCountry } from "../../../lib/countries";
import { useStorageStore } from "../../storage/stores/useStorageStore";
import { FixedRules, Section } from "../../workflows/components/builder/parts";
import { ComplianceRecords } from "../components/ComplianceRecords";
import { DEMO_COUNTRY_RULES, DEMO_RESIDENCY, PRIVACY_RIGHTS } from "../data/securityDemo";

const PRINCIPLES = [
  {
    icon: EyeOff,
    title: "Only what's needed",
    text: "Each workflow collects only the details its checks need. Extra fields can't be added to the customer screens without a stated purpose.",
  },
  {
    icon: Fingerprint,
    title: "Extra care for biometrics",
    text: "Face images and liveness videos need explicit consent, are kept apart, and have the shortest retention.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    text: "Masking, temporary document links and company isolation are the default everywhere, not settings to turn on.",
  },
];

const COUNTRY_FIELDS = [
  ["documents", "Accepted documents"],
  ["information", "Required information"],
  ["biometrics", "Biometric processing"],
  ["authorisation", "Authorisation"],
  ["retention", "Retention"],
  ["residency", "Residency"],
  ["restrictions", "Restrictions"],
  ["reporting", "Reporting"],
];

// 14.2 Privacy and compliance (PR-386 to PR-396).
export default function PrivacyPage() {
  const [country, setCountry] = useState("IN");
  const requests = useStorageStore((state) => state.requests);
  const openRequests = requests.filter((item) => !["Completed", "Rejected"].includes(item.status)).length;
  const rules = DEMO_COUNTRY_RULES[country];

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid gap-4 md:grid-cols-3">
        {PRINCIPLES.map((item) => (
          <li key={item.title} className="rounded-2xl border border-line bg-surface p-5">
            <item.icon className="size-5 text-brand-fg" aria-hidden="true" />
            <p className="mt-3 font-semibold text-ink">{item.title}</p>
            <p className="mt-1 text-sm text-ink-soft">{item.text}</p>
          </li>
        ))}
      </ul>

      <FixedRules
        title="Controls a workflow can't switch off"
        items={[
          "The consent screen and privacy notice before any data is collected.",
          "Encryption, masking, temporary document links and audit records.",
          "Minimum retention required by law, and legal holds.",
          "Country rules for the customer's country, listed below.",
        ]}
      />

      <Section
        title="Country rules"
        description="Applied automatically by the customer's country. Example values until the compliance team confirms each country."
        action={
          <SelectBase
            aria-label="Country"
            size="sm"
            prefix="Country"
            options={Object.keys(DEMO_COUNTRY_RULES).map((code) => ({
              value: code,
              label: getCountry(code)?.name ?? code,
            }))}
            value={country}
            onChange={setCountry}
            className="w-fit"
            menuClassName="w-56"
          />
        }
      >
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {COUNTRY_FIELDS.map(([key, label]) => (
            <div key={key}>
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="text-sm text-ink">{rules[key]}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Section title="Where data is kept and processed">
          <ul className="-mx-5 -my-4 divide-y divide-line">
            {DEMO_RESIDENCY.map((item) => (
              <li key={item.data} className="flex flex-wrap gap-x-4 gap-y-0.5 px-5 py-3 text-sm">
                <span className="min-w-48 flex-1 text-ink">{item.data}</span>
                <span className="flex-1 text-ink-soft">
                  {item.where}
                  <span className="block text-xs text-muted">{item.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
        <div className="flex flex-col gap-5">
          <FixedRules
            title="Processing in another country"
            items={[
              "Data only leaves its country where that country's rules allow it, with the safeguards they require.",
              "Third-party checks, like government databases, happen in the customer's own country.",
              "You're told before a new country or provider is added to your processing.",
            ]}
          />
          <Section
            title="Privacy rights"
            action={
              <Link to="/storage/requests" className="text-sm font-semibold text-brand-fg hover:underline">
                Data requests ({openRequests} open)
              </Link>
            }
          >
            <dl className="flex flex-col gap-2.5 text-sm">
              {PRIVACY_RIGHTS.map(([right, text]) => (
                <div key={right} className="flex gap-3">
                  <dt className="w-24 shrink-0 font-medium text-ink">{right}</dt>
                  <dd className="text-ink-soft">{text}</dd>
                </div>
              ))}
            </dl>
          </Section>
        </div>
      </div>

      <ComplianceRecords />
    </div>
  );
}
