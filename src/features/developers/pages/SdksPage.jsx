import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Badge } from "../../../components/ui/Badge";
import { formatDate } from "../../../lib/formatters";
import { FixedRules, Section } from "../../workflows/components/builder/parts";
import { CodeBlock, CopyButton, Method } from "../components/DevParts";
import { API_AREAS, API_VERSIONS, RATE_LIMITS, SDKS } from "../data/devConfig";
import { TBody, THead, Table, Td, Th, Tr } from "../../../components/ui/DataTable";

const SECTIONS = [
  { id: "api", label: "API reference" },
  { id: "limits", label: "Rate limits" },
  { id: "versions", label: "Versions" },
  { id: "web", label: "Web SDK" },
  { id: "mobile", label: "Mobile SDKs" },
  { id: "backend", label: "Backend SDKs" },
  { id: "mcp", label: "MCP server" },
];

const SUCCESS = `{
  "status": "ok",
  "request_id": "req_4f2a91",
  "data": { "session_id": "ses_8f12b4", "status": "processing" },
  "pagination": { "next_cursor": null }
}`;

const ERROR = `{
  "error": {
    "code": "validation_failed",
    "message": "customer_reference must be 64 characters or fewer.",
    "request_id": "req_4f2a92"
  }
}`;

const CREATE = `curl https://api.octify.example/v1/sessions \\
  -H "Authorization: Bearer $OCTIFY_API_KEY" \\
  -H "Idempotency-Key: 7d1c4e0a-onboarding-10481" \\
  -H "Content-Type: application/json" \\
  -d '{ "workflow_id": "wf_retail", "customer_reference": "CUST-10481" }'`;

const WEB = `import { OctifyVerification } from "@octify/web-sdk";

// sessionToken comes from your server: short-lived and for one session only
const verification = OctifyVerification.start({
  sessionToken,
  container: "#verify",
});

verification.on("completed", () => {
  // Not the final decision: confirm it on your server with the API or a webhook
  showWaitingScreen();
});`;

/*
  10.3 API reference (PR-223 to PR-227, PR-229) and 10.7 SDK information (PR-241 to PR-258).
*/
export default function SdksPage() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  return (
    <div className="grid gap-5 xl:grid-cols-[12rem_minmax(0,1fr)]">
      <nav aria-label="On this page" className="hidden xl:block">
        <ul className="sticky top-4 flex flex-col gap-0.5 text-sm">
          {SECTIONS.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block rounded-lg px-3 py-1.5 text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex min-w-0 flex-col gap-5">
        <div id="api" className="scroll-mt-4">
          <Section
            title="API reference"
            description="REST API over HTTPS. Every response carries a request_id to track it."
          >
            <ul className="-mx-5 -mt-4 mb-4 divide-y divide-line">
              {API_AREAS.map((area) => (
                <li key={area.path + area.method} className="flex items-center gap-3 px-5 py-2 text-sm">
                  <Method method={area.method} />
                  <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink">{area.path}</span>
                  <span className="hidden text-ink-soft sm:block">{area.label}</span>
                </li>
              ))}
            </ul>
            <div className="grid gap-4 lg:grid-cols-2">
              <CodeBlock label="Successful response" code={SUCCESS} />
              <CodeBlock label="Error response" code={ERROR} />
            </div>
            <div className="mt-4">
              <CodeBlock label="Create a session (idempotent)" code={CREATE} />
            </div>
            <ul className="mt-4 flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink-soft">
              <li>
                Errors have an HTTP status, a stable code, a clear message and the request ID. Internal details are
                never included.
              </li>
              <li>
                Send an Idempotency-Key with anything billable. The same key and body returns the first result; a
                different body is refused with 409.
              </li>
              <li>Lists are paged with a cursor.</li>
            </ul>
          </Section>
        </div>

        <div id="limits" className="scroll-mt-4">
          <Section
            title="Rate limits"
            description="Per key and operation. Limits also depend on your plan and workspace."
          >
            <div className="-mx-5 -my-4 overflow-x-auto">
              <Table className="w-full min-w-[480px] text-left text-sm">
                <THead className="text-xs text-muted">
                  <Tr className="border-b border-line">
                    <Th scope="col" className="px-5 py-2.5 font-medium">
                      Operation
                    </Th>
                    <Th scope="col" className="px-3 py-2.5 text-right font-medium">
                      Sandbox
                    </Th>
                    <Th scope="col" className="px-5 py-2.5 text-right font-medium">
                      Production
                    </Th>
                  </Tr>
                </THead>
                <TBody className="divide-y divide-line">
                  {RATE_LIMITS.map((row) => (
                    <Tr key={row.operation}>
                      <Td className="px-5 py-2.5 text-ink">{row.operation}</Td>
                      <Td className="px-3 py-2.5 text-right text-ink-soft tabular-nums">{row.sandbox} / min</Td>
                      <Td className="px-5 py-2.5 text-right text-ink-soft tabular-nums">{row.production} / min</Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
            <p className="mt-6 text-sm text-ink-soft">
              Over the limit, the API answers <span className="font-mono">429 rate_limited</span> with a Retry-After
              header saying how long to wait.
            </p>
          </Section>
        </div>

        <div id="versions" className="scroll-mt-4">
          <Section title="API versions" description="Each version has release notes and a migration guide.">
            <ul className="-my-2 divide-y divide-line">
              {API_VERSIONS.map((item) => (
                <li key={item.version} className="flex flex-wrap items-start gap-3 py-3">
                  <span className="w-12 font-mono text-sm font-semibold text-ink">{item.version}</span>
                  <Badge tone={item.status === "Current" ? "success" : "neutral"} dot>
                    {item.status}
                  </Badge>
                  <p className="min-w-0 flex-1 text-sm text-ink-soft">
                    {item.note}
                    {item.released && (
                      <span className="block text-xs text-muted">Released {formatDate(item.released)}</span>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <div id="web" className="scroll-mt-4">
          <Section
            title="Web SDK"
            description={`Version ${SDKS.web.versions[0].version}, released ${formatDate(SDKS.web.versions[0].released)}.`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 rounded-xl border border-line px-3 py-2">
                <code className="flex-1 font-mono text-[13px] text-ink">{SDKS.web.install}</code>
                <CopyButton value={SDKS.web.install} />
              </div>
              <CodeBlock label="Start a verification" code={WEB} />
              <div className="flex flex-wrap gap-1.5">
                {SDKS.web.features.map((feature) => (
                  <span key={feature} className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-ink-soft">
                    {feature}
                  </span>
                ))}
              </div>
              <p className="text-sm text-ink-soft">
                Events: <span className="font-mono text-[13px]">{SDKS.web.events.join(", ")}</span>
              </p>
              <FixedRules
                title="Good to know"
                items={[
                  "Starts with a short-lived session credential from your server. Never put a secret key in browser code",
                  "A completed event isn't the final decision. Confirm it on your server",
                  "Uses your branding within the allowed settings",
                  "Unsupported browsers get clear guidance, such as continuing on a phone",
                ]}
              />
            </div>
          </Section>
        </div>

        <div id="mobile" className="scroll-mt-4">
          <Section
            title="Mobile SDKs"
            description="Session start, document and face capture, liveness, device checks, progress, errors and branding."
          >
            <div className="-mx-5 -mt-4 overflow-x-auto">
              <Table className="w-full min-w-[460px] text-left text-sm">
                <THead className="text-xs text-muted">
                  <Tr className="border-b border-line">
                    <Th scope="col" className="px-5 py-2.5 font-medium">
                      Platform
                    </Th>
                    <Th scope="col" className="px-3 py-2.5 font-medium">
                      Version
                    </Th>
                    <Th scope="col" className="px-3 py-2.5 font-medium">
                      Supports
                    </Th>
                    <Th scope="col" className="px-5 py-2.5 font-medium">
                      Released
                    </Th>
                  </Tr>
                </THead>
                <TBody className="divide-y divide-line">
                  {SDKS.mobile.versions.map((item) => (
                    <Tr key={item.name}>
                      <Td className="px-5 py-2.5 font-medium text-ink">{item.name}</Td>
                      <Td className="px-3 py-2.5 font-mono text-[13px] text-ink-soft">{item.version}</Td>
                      <Td className="px-3 py-2.5 text-ink-soft">{item.min}+</Td>
                      <Td className="px-5 py-2.5 text-ink-soft">{formatDate(item.released)}</Td>
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </div>
            <div className="mt-4">
              <FixedRules
                title="Built in"
                items={[
                  "Native camera features, and only the permissions each step needs",
                  "Handles going to the background, calls, rotation, lost connection and session expiry",
                  "Release notes, compatibility, upgrade steps and deprecation notices for each version",
                  "No permanent secret keys inside the app",
                ]}
              />
            </div>
          </Section>
        </div>

        <div id="backend" className="scroll-mt-4">
          <Section
            title="Backend SDKs"
            description="Authentication, sessions, results, errors, idempotency and webhook signature checks."
          >
            <ul className="-my-2 divide-y divide-line">
              {SDKS.backend.versions.map((item) => (
                <li key={item.name} className="flex flex-wrap items-center gap-3 py-2.5">
                  <span className="w-20 text-sm font-medium text-ink">{item.name}</span>
                  <span className="w-14 font-mono text-xs text-muted">{item.version}</span>
                  <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-ink-soft">{item.install}</code>
                  <span className="hidden text-xs text-muted md:block">{item.min}+</span>
                  <CopyButton value={item.install} />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted">
              Each SDK has install steps, configuration, examples, supported versions, error help and security advice.
            </p>
          </Section>
        </div>

        <div id="mcp" className="scroll-mt-4">
          <Section title="MCP server" action={<Badge>Coming later</Badge>}>
            <p className="text-sm text-ink-soft">Lets supported AI tools use Octify services you've allowed.</p>
            <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-sm text-ink-soft">
              <li>Needs sign-in and follows your organisation and workspace permissions</li>
              <li>Only allowed operations, with customer data protected and key activity recorded</li>
              <li>Sensitive actions may need an extra approval. It never gets around platform security</li>
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
}
