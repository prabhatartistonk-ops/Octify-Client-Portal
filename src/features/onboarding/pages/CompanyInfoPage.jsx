import { Globe } from "lucide-react";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { COUNTRY_OPTIONS } from "../../../lib/countries";
import { PhoneInput } from "../../auth/components/PhoneInput";
import { AddressFields } from "../components/AddressFields";
import { ChoiceGrid } from "../components/ChoiceGrid";
import { FormSection } from "../components/FormSection";
import { FormShell } from "../components/FormShell";
import { INDUSTRY_OPTIONS, USE_OPTIONS, VOLUME_OPTIONS } from "../data/onboardingConfig";
import { useApplicationAccess } from "../hooks/useApplicationAccess";
import { useSectionForm } from "../hooks/useSectionForm";
import { validateCompany } from "../utils/onboardingRules";

// 3.1 Create company account (PR-021).
export default function CompanyInfoPage() {
  const access = useApplicationAccess();
  const form = useSectionForm("company", validateCompany, "/onboarding/business");
  const { values, update, errors } = form;
  const text = (key) => (event) => update({ [key]: event.target.value });

  return (
    <FormShell
      section="company"
      title="Company information"
      description="Tell us about your company. This must match your registration documents."
      readOnly={access.readOnly}
      readOnlyReason={access.reason}
      form={form}
    >
      <FormSection title="Company details" description="Legal identity of the company applying for Production.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Legal company name"
            name="legalName"
            autoComplete="organization"
            value={values.legalName}
            onChange={text("legalName")}
            error={errors.legalName}
            hint="Exactly as on the registration certificate"
            required
          />
          <Input
            label="Trading name"
            name="tradingName"
            value={values.tradingName}
            onChange={text("tradingName")}
            hint="The name your customers know, if different (optional)"
          />
          <Select
            label="Registration country"
            name="registrationCountry"
            options={COUNTRY_OPTIONS}
            searchable
            searchPlaceholder="Search countries"
            placeholder="Choose country"
            value={values.registrationCountry}
            onChange={(registrationCountry) => update({ registrationCountry })}
            error={errors.registrationCountry}
            hint="Decides which country-specific documents we ask for"
            required
          />
          <Input
            label="Company registration number"
            name="registrationNumber"
            value={values.registrationNumber}
            onChange={text("registrationNumber")}
            error={errors.registrationNumber}
            className="font-mono"
            required
          />
          <Input
            label="Website"
            name="website"
            type="url"
            inputMode="url"
            placeholder="https://"
            startAdornment={<Globe className="size-4" aria-hidden="true" />}
            value={values.website}
            onChange={text("website")}
            error={errors.website}
          />
          <Select
            label="Industry"
            name="industry"
            options={INDUSTRY_OPTIONS}
            placeholder="Choose industry"
            value={values.industry}
            onChange={(industry) => update({ industry })}
            error={errors.industry}
            required
          />
          <div className="sm:col-span-2">
            <Textarea
              label="Business description"
              name="description"
              maxLength={500}
              value={values.description}
              onChange={text("description")}
              error={errors.description}
              hint="What your company does and who your customers are"
              required
            />
          </div>
        </div>
      </FormSection>

      <FormSection title="Business address" description="Where the company operates from.">
        <AddressFields
          prefix="address"
          value={values.address}
          onChange={(address) => update({ address })}
          errors={errors}
        />
      </FormSection>

      <FormSection title="Contact information" description="Who Octify contacts about this application.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Contact person"
            name="contactName"
            autoComplete="name"
            value={values.contactName}
            onChange={text("contactName")}
            error={errors.contactName}
            required
          />
          <Input
            label="Job title"
            name="contactTitle"
            autoComplete="organization-title"
            value={values.contactTitle}
            onChange={text("contactTitle")}
          />
          <Input
            label="Email"
            name="contactEmail"
            type="email"
            autoComplete="email"
            value={values.contactEmail}
            onChange={text("contactEmail")}
            error={errors.contactEmail}
            required
          />
          <PhoneInput
            name="contactPhone"
            countryCode={values.contactPhoneCountry}
            onCountryChange={(contactPhoneCountry) => update({ contactPhoneCountry })}
            value={values.contactPhone}
            onChange={text("contactPhone")}
            error={errors.contactPhone}
            required
          />
        </div>
      </FormSection>

      <FormSection title="How you'll use Octify" description="Helps Octify review your request and plan capacity.">
        <Select
          label="Expected verification volume"
          name="expectedVolume"
          options={VOLUME_OPTIONS}
          placeholder="Choose a range"
          value={values.expectedVolume}
          onChange={(expectedVolume) => update({ expectedVolume })}
          error={errors.expectedVolume}
          required
        />
        <ChoiceGrid
          legend="Intended use of Octify"
          name="intendedUse"
          options={USE_OPTIONS}
          value={values.intendedUse}
          onChange={(intendedUse) => update({ intendedUse })}
          error={errors.intendedUse}
          required
        />
        <Textarea
          label="Anything else about your use case"
          name="intendedUseDetails"
          rows={3}
          maxLength={300}
          value={values.intendedUseDetails}
          onChange={text("intendedUseDetails")}
          hint="Optional"
        />
      </FormSection>
    </FormShell>
  );
}
