import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, CircleAlert, FileText, Pencil } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Card, CardBody, CardFooter, CardHeader } from "../../../components/ui/Card";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Modal } from "../../../components/ui/Modal";
import { PageHeader } from "../../../components/ui/PageHeader";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { getCountry } from "../../../lib/countries";
import { cn } from "../../../lib/utils";
import { OnboardingSteps } from "../components/OnboardingSteps";
import { RequirementsCard } from "../components/RequirementsCard";
import {
  AGREEMENTS,
  INDUSTRY_OPTIONS,
  PLANS,
  SERVICE_OPTIONS,
  USE_OPTIONS,
  VOLUME_OPTIONS,
  getCountryDocuments,
} from "../data/onboardingConfig";
import { onboardingMockService } from "../data/onboardingMockService";
import { useApplicationAccess } from "../hooks/useApplicationAccess";
import { useOnboardingStore } from "../stores/useOnboardingStore";
import { getRequirements, getStepState } from "../utils/onboardingRules";

const labelOf = (options, value) => options.find((option) => option.value === value)?.label;
const listOf = (options, values) => values.map((value) => labelOf(options, value)).join(", ");
const countryName = (code) => getCountry(code)?.name;
const addressText = (address) =>
  [address.line1, address.line2, address.city, address.region, address.postalCode, countryName(address.country)]
    .filter(Boolean)
    .join(", ");
const fileCount = (files) => (files?.length ? `${files.length} file${files.length > 1 ? "s" : ""}` : null);

function Row({ label, value }) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[14rem_1fr] sm:gap-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className={cn("text-sm break-words", value ? "text-ink" : "font-medium text-danger")}>
        {value || (
          <span className="inline-flex items-center gap-1">
            <CircleAlert className="size-3.5" aria-hidden="true" />
            Missing
          </span>
        )}
      </dd>
    </div>
  );
}

function SummaryCard({ title, to, editable, children }) {
  return (
    <Card>
      <CardHeader
        title={title}
        action={
          editable && (
            <Link
              to={to}
              className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-brand-fg hover:underline"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Edit
            </Link>
          )
        }
      />
      <CardBody className="py-2">
        <dl className="divide-y divide-line">{children}</dl>
      </CardBody>
    </Card>
  );
}

// 3.5 Request production access (PR-025): check everything, then send.
export default function ReviewSubmitPage() {
  const navigate = useNavigate();
  const state = useOnboardingStore();
  const submit = useOnboardingStore((store) => store.submit);
  const access = useApplicationAccess();
  const [declared, setDeclared] = useState(false);
  const [declareError, setDeclareError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const send = useAsyncAction(onboardingMockService.submitRequest);

  const { company, business, agreements } = state;
  const requirements = getRequirements(state);
  const ready = requirements.every((item) => item.done);
  const resubmit = state.status === "Additional Information Required";
  const canSend = !access.readOnly;
  const plan = PLANS.find((item) => item.id === agreements.plan);

  function openConfirm() {
    if (!declared) {
      setDeclareError("Confirm the information is correct before you send it.");
      document.querySelector('[name="declaration"]')?.focus();
      return;
    }
    setConfirming(true);
  }

  async function handleSend() {
    const result = await send.run();
    if (!result.ok) return;
    submit(result.data);
    navigate("/onboarding", { replace: true });
  }

  return (
    <>
      <Link
        to="/onboarding"
        className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Onboarding overview
      </Link>
      <PageHeader
        title="Review & submit"
        description="Check your application, then ask Octify for production access."
      />
      <div className="flex flex-col gap-6">
        <OnboardingSteps stepState={getStepState(state)} />
        {access.readOnly && (
          <Alert tone="info" title="View only">
            {access.reason}
          </Alert>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
            <SummaryCard title="Company information" to="/onboarding/company" editable={canSend}>
              <Row label="Legal name" value={company.legalName} />
              <Row label="Trading name" value={company.tradingName || "—"} />
              <Row
                label="Registration"
                value={
                  company.registrationNumber &&
                  `${company.registrationNumber} · ${countryName(company.registrationCountry) ?? ""}`
                }
              />
              <Row label="Business address" value={addressText(company.address)} />
              <Row label="Website" value={company.website || "—"} />
              <Row label="Industry" value={labelOf(INDUSTRY_OPTIONS, company.industry)} />
              <Row label="Contact" value={company.contactName && `${company.contactName} · ${company.contactEmail}`} />
              <Row label="Expected volume" value={labelOf(VOLUME_OPTIONS, company.expectedVolume)} />
              <Row label="Intended use" value={listOf(USE_OPTIONS, company.intendedUse)} />
            </SummaryCard>

            <SummaryCard title="Business verification" to="/onboarding/business" editable={canSend}>
              <Row label="Registration certificate" value={fileCount(business.registrationCertificate)} />
              <Row label="Tax registration" value={business.taxId} />
              <Row
                label="Business licences"
                value={
                  business.licenceNumber
                    ? `${business.licenceNumber} · ${fileCount(business.licences) ?? "no file"}`
                    : "—"
                }
              />
              <Row
                label="Registered address"
                value={
                  business.registeredSameAsBusiness
                    ? "Same as business address"
                    : addressText(business.registeredAddress)
                }
              />
              <Row
                label="Authorised representative"
                value={business.repName && `${business.repName} · ${business.repTitle}`}
              />
              <Row
                label="Ownership"
                value={
                  business.noMajorOwner
                    ? "No one owns 25% or more"
                    : business.owners.map((owner) => `${owner.name} (${owner.share}%)`).join(", ")
                }
              />
              <Row label="Countries" value={business.verifyCountries.map(countryName).join(", ")} />
              <Row label="Services" value={listOf(SERVICE_OPTIONS, business.services)} />
              {getCountryDocuments(company.registrationCountry).map((doc) => (
                <Row key={doc.id} label={doc.label} value={fileCount(business.countryDocs[doc.id])} />
              ))}
            </SummaryCard>

            <SummaryCard title="Agreements & plan" to="/onboarding/agreements" editable={canSend}>
              {AGREEMENTS.map((agreement) => (
                <Row
                  key={agreement.id}
                  label={agreement.title}
                  value={agreements.accepted[agreement.id] && `Accepted (${agreement.version})`}
                />
              ))}
              <Row
                label="Accepted by"
                value={agreements.signerName && `${agreements.signerName} · ${agreements.signerTitle}`}
              />
              <Row label="Plan" value={plan && `${plan.title} (prepaid)`} />
            </SummaryCard>
          </div>

          <div className="flex min-w-0 flex-col gap-6">
            <RequirementsCard requirements={requirements} editable={canSend} />

            {canSend && (
              <Card>
                <CardHeader
                  title={resubmit ? "Send updated information" : "Send your request"}
                  description="Octify's compliance team reviews every request."
                />
                <CardBody className="flex flex-col gap-4">
                  {!ready && <Alert tone="warning">Complete every check above before you send the request.</Alert>}
                  <Checkbox
                    name="declaration"
                    checked={declared}
                    disabled={!ready}
                    onChange={(event) => {
                      setDeclared(event.target.checked);
                      setDeclareError("");
                    }}
                    error={declareError}
                    label="I confirm this information is correct and I'm allowed to apply for this company."
                  />
                </CardBody>
                <CardFooter>
                  <Button fullWidth disabled={!ready} onClick={openConfirm}>
                    {resubmit ? "Send updated information" : "Request production access"}
                  </Button>
                </CardFooter>
              </Card>
            )}

            {state.submittedAt && !canSend && (
              <Card>
                <CardBody className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-success-soft text-success">
                    <Check className="size-4" aria-hidden="true" />
                  </span>
                  <p className="text-sm text-ink-soft">
                    Request sent. Reference <span className="font-mono text-ink">{state.reference}</span>.
                  </p>
                </CardBody>
              </Card>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {confirming && (
          <Modal
            title={resubmit ? "Send the updated information?" : "Request production access?"}
            description="You can't change the application while Octify reviews it."
            onClose={() => !send.loading && setConfirming(false)}
            footer={
              <>
                <Button variant="outline" onClick={() => setConfirming(false)} disabled={send.loading}>
                  Cancel
                </Button>
                <Button loading={send.loading} onClick={handleSend}>
                  Send request
                </Button>
              </>
            }
          >
            <div className="flex flex-col gap-3 text-sm text-ink-soft">
              {send.error && <Alert tone="danger">The request couldn't be sent. Please try again.</Alert>}
              <p className="flex items-start gap-2">
                <FileText className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
                {company.legalName} · {plan?.title} plan
              </p>
              <p>We'll email {company.contactEmail} when there's a decision. Your Sandbox keeps working meanwhile.</p>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </>
  );
}
