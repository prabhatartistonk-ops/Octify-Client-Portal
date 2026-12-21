import { Link } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { Checkbox } from "../../../components/ui/Checkbox";
import { FileUpload } from "../../../components/ui/FileUpload";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { COUNTRY_OPTIONS, getCountry } from "../../../lib/countries";
import { PhoneInput } from "../../auth/components/PhoneInput";
import { AddressFields } from "../components/AddressFields";
import { ChoiceGrid } from "../components/ChoiceGrid";
import { FormSection } from "../components/FormSection";
import { FormShell } from "../components/FormShell";
import { OwnersEditor } from "../components/OwnersEditor";
import { FILE_RULES, SERVICE_OPTIONS, getCountryDocuments } from "../data/onboardingConfig";
import { onboardingMockService } from "../data/onboardingMockService";
import { useApplicationAccess } from "../hooks/useApplicationAccess";
import { useSectionForm } from "../hooks/useSectionForm";
import { useOnboardingStore } from "../stores/useOnboardingStore";
import { needsLicence, validateBusiness } from "../utils/onboardingRules";

const MARKET_OPTIONS = COUNTRY_OPTIONS.slice(0, 13);

// 3.4 Business verification: the company's own application for Production (PR-024).
export default function BusinessVerificationPage() {
  const access = useApplicationAccess();
  const company = useOnboardingStore((state) => state.company);
  const validate = (values) => validateBusiness(values, company);
  const form = useSectionForm("business", validate, "/onboarding/agreements");
  const { values, update, errors } = form;
  const text = (key) => (event) => update({ [key]: event.target.value });
  const licenceRequired = needsLicence(company);
  const countryDocs = getCountryDocuments(company.registrationCountry);
  const countryName = getCountry(company.registrationCountry)?.name;

  const upload = (key, extra = {}) => ({
    name: key,
    files: values[key],
    onChange: (files) => update({ [key]: files }),
    upload: onboardingMockService.uploadFile,
    accept: FILE_RULES.accept,
    acceptLabel: FILE_RULES.acceptLabel,
    maxBytes: FILE_RULES.maxBytes,
    error: errors[key],
    disabled: access.readOnly,
    ...extra,
  });

  return (
    <FormShell
      section="business"
      title="Business verification"
      description="Documents and details Octify needs to approve your company for Production."
      readOnly={access.readOnly}
      readOnlyReason={access.reason}
      form={form}
    >
      <Alert tone="info">
        This is your company's own application. Checking the businesses <em>you</em> onboard (KYB) is set up later in
        your workflows.
      </Alert>

      <FormSection title="Registration" description="Proof that the company is legally registered.">
        <FileUpload label="Company registration certificate" required {...upload("registrationCertificate")} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Tax registration number"
            name="taxId"
            value={values.taxId}
            onChange={text("taxId")}
            error={errors.taxId}
            className="font-mono"
            required
          />
          <div className="hidden sm:block" />
        </div>
        <FileUpload
          label="Tax registration document"
          hint={`Optional. ${FILE_RULES.acceptLabel}, up to 10 MB`}
          {...upload("taxDocument")}
        />
      </FormSection>

      <FormSection
        title="Business licences"
        description={
          licenceRequired
            ? "Required for your industry. Upload every licence that covers the services you offer."
            : "Optional for your industry. Add any licence you hold."
        }
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Licence number"
            name="licenceNumber"
            value={values.licenceNumber}
            onChange={text("licenceNumber")}
            error={errors.licenceNumber}
            required={licenceRequired}
          />
          <Input
            label="Issued by"
            name="licenceAuthority"
            placeholder="e.g. Central bank or financial regulator"
            value={values.licenceAuthority}
            onChange={text("licenceAuthority")}
            error={errors.licenceAuthority}
            required={licenceRequired}
          />
        </div>
        <FileUpload label="Licence documents" multiple required={licenceRequired} {...upload("licences")} />
      </FormSection>

      <FormSection title="Registered business address" description="The official address on your registration.">
        <Checkbox
          name="registeredSameAsBusiness"
          checked={values.registeredSameAsBusiness}
          onChange={(event) => update({ registeredSameAsBusiness: event.target.checked })}
          label="Same as the business address in Company information"
        />
        {!values.registeredSameAsBusiness && (
          <>
            <AddressFields
              prefix="registeredAddress"
              value={values.registeredAddress}
              onChange={(registeredAddress) => update({ registeredAddress })}
              errors={errors}
            />
            <FileUpload
              label="Proof of registered address"
              hint="Utility bill, lease or official letter from the last 3 months"
              required
              {...upload("addressProof")}
            />
          </>
        )}
      </FormSection>

      <FormSection
        title="Authorised representative"
        description="The person allowed to act for the company with Octify."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full name"
            name="repName"
            value={values.repName}
            onChange={text("repName")}
            error={errors.repName}
            required
          />
          <Input
            label="Job title"
            name="repTitle"
            value={values.repTitle}
            onChange={text("repTitle")}
            error={errors.repTitle}
            required
          />
          <Input
            label="Email"
            name="repEmail"
            type="email"
            value={values.repEmail}
            onChange={text("repEmail")}
            error={errors.repEmail}
            required
          />
          <PhoneInput
            name="repPhone"
            countryCode={values.repPhoneCountry}
            onCountryChange={(repPhoneCountry) => update({ repPhoneCountry })}
            value={values.repPhone}
            onChange={text("repPhone")}
            error={errors.repPhone}
            required
          />
          <Select
            label="Nationality"
            name="repNationality"
            options={COUNTRY_OPTIONS}
            searchable
            placeholder="Choose country"
            value={values.repNationality}
            onChange={(repNationality) => update({ repNationality })}
            error={errors.repNationality}
            required
          />
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <FileUpload
            label="Identity document"
            hint="Passport or national ID, all sides"
            required
            {...upload("repIdDocument")}
          />
          <FileUpload
            label="Proof of authority"
            hint="Board resolution or power of attorney"
            required
            {...upload("repAuthority")}
          />
        </div>
      </FormSection>

      <FormSection title="Ownership" description="Everyone who owns 25% or more, directly or through other companies.">
        <OwnersEditor
          owners={values.owners}
          noMajorOwner={values.noMajorOwner}
          onChange={update}
          errors={errors}
          disabled={access.readOnly}
        />
        <FileUpload
          label="Ownership structure chart"
          hint="Optional. Helps when ownership runs through several companies."
          {...upload("ownershipChart")}
        />
      </FormSection>

      <FormSection
        title="Intended use of verification services"
        description="Where and how you'll verify your customers."
      >
        <ChoiceGrid
          legend="Countries you'll verify customers in"
          name="verifyCountries"
          options={MARKET_OPTIONS}
          value={values.verifyCountries}
          onChange={(verifyCountries) => update({ verifyCountries })}
          error={errors.verifyCountries}
          columns={4}
          required
        />
        <ChoiceGrid
          legend="Services you plan to use"
          name="services"
          options={SERVICE_OPTIONS}
          value={values.services}
          onChange={(services) => update({ services })}
          error={errors.services}
          required
        />
        <Textarea
          label="Use case"
          name="useCase"
          rows={3}
          maxLength={500}
          value={values.useCase}
          onChange={text("useCase")}
          error={errors.useCase}
          hint="Which customers you'll verify and at what point in your process"
          required
        />
      </FormSection>

      <FormSection
        id="country-documents"
        title="Country-specific documents"
        description={
          countryName
            ? `Extra documents for companies registered in ${countryName}.`
            : "Choose your registration country in Company information to see what's needed."
        }
      >
        {!company.registrationCountry ? (
          <Link to="/onboarding/company" className="text-sm font-semibold text-brand-fg hover:underline">
            Add registration country
          </Link>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {countryDocs.map((doc) => (
              <FileUpload
                key={doc.id}
                label={doc.label}
                required
                {...upload(`countryDoc.${doc.id}`, {
                  files: values.countryDocs[doc.id] ?? [],
                  onChange: (files) => update({ countryDocs: { ...values.countryDocs, [doc.id]: files } }),
                })}
              />
            ))}
          </div>
        )}
      </FormSection>
    </FormShell>
  );
}
