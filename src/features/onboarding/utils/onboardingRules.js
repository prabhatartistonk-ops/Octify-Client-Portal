import { AGREEMENTS, REGULATED_INDUSTRIES, STATUSES, getCountryDocuments } from "../data/onboardingConfig";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_PATTERN = /^https?:\/\/[^\s.]+\.[^\s]+$/i;

const blank = (value) => !String(value ?? "").trim();
const noFiles = (files) => !files?.length;

// Proposal: Admin and Manager can change the application; everyone else sees it read-only.
export function canManageOnboarding(role) {
  return role === "Admin" || role === "Manager";
}

export function isEditable(status) {
  return Boolean(STATUSES[status]?.editable);
}

function validateAddress(address, prefix, errors) {
  if (blank(address.line1)) errors[`${prefix}.line1`] = "Enter the street address.";
  if (blank(address.city)) errors[`${prefix}.city`] = "Enter the city.";
  if (blank(address.postalCode)) errors[`${prefix}.postalCode`] = "Enter the postal code.";
  if (blank(address.country)) errors[`${prefix}.country`] = "Choose the country.";
}

export function validateCompany(values) {
  const errors = {};
  if (blank(values.legalName)) errors.legalName = "Enter the legal company name.";
  if (blank(values.registrationCountry)) errors.registrationCountry = "Choose the registration country.";
  if (blank(values.registrationNumber)) errors.registrationNumber = "Enter the company registration number.";
  validateAddress(values.address, "address", errors);
  if (!blank(values.website) && !URL_PATTERN.test(values.website.trim()))
    errors.website = "Enter a full address, starting with https://";
  if (blank(values.industry)) errors.industry = "Choose your industry.";
  if (values.description.trim().length < 20) errors.description = "Describe your business in at least 20 characters.";
  if (blank(values.contactName)) errors.contactName = "Enter the contact person's name.";
  if (!EMAIL.test(values.contactEmail.trim())) errors.contactEmail = "Enter a valid email address.";
  if (values.contactPhone.replace(/\D/g, "").length < 6) errors.contactPhone = "Enter a valid phone number.";
  if (blank(values.expectedVolume)) errors.expectedVolume = "Choose your expected volume.";
  if (!values.intendedUse.length) errors.intendedUse = "Choose at least one use.";
  return errors;
}

export function needsLicence(company) {
  return REGULATED_INDUSTRIES.includes(company.industry);
}

export function validateBusiness(values, company) {
  const errors = {};
  if (noFiles(values.registrationCertificate))
    errors.registrationCertificate = "Upload the company registration certificate.";
  if (needsLicence(company)) {
    if (blank(values.licenceNumber)) errors.licenceNumber = "Enter the licence number.";
    if (blank(values.licenceAuthority)) errors.licenceAuthority = "Enter who issued the licence.";
    if (noFiles(values.licences)) errors.licences = "Upload your business licence.";
  }
  if (blank(values.taxId)) errors.taxId = "Enter the tax registration number.";
  if (!values.registeredSameAsBusiness) {
    validateAddress(values.registeredAddress, "registeredAddress", errors);
    if (noFiles(values.addressProof)) errors.addressProof = "Upload proof of the registered address.";
  }
  if (blank(values.repName)) errors.repName = "Enter the representative's full name.";
  if (blank(values.repTitle)) errors.repTitle = "Enter their job title.";
  if (!EMAIL.test(values.repEmail.trim())) errors.repEmail = "Enter a valid email address.";
  if (values.repPhone.replace(/\D/g, "").length < 6) errors.repPhone = "Enter a valid phone number.";
  if (blank(values.repNationality)) errors.repNationality = "Choose their nationality.";
  if (noFiles(values.repIdDocument)) errors.repIdDocument = "Upload their identity document.";
  if (noFiles(values.repAuthority)) errors.repAuthority = "Upload proof they can act for the company.";

  if (!values.noMajorOwner && !values.owners.length)
    errors.owners = "Add the owners, or confirm that no one owns 25% or more.";
  let total = 0;
  values.owners.forEach((owner) => {
    const share = Number(owner.share);
    total += Number.isFinite(share) ? share : 0;
    if (blank(owner.name)) errors[`owner.${owner.id}.name`] = "Enter the name.";
    if (blank(owner.country)) errors[`owner.${owner.id}.country`] = "Choose the country.";
    if (!(share > 0 && share <= 100)) errors[`owner.${owner.id}.share`] = "Enter 1 to 100.";
  });
  if (total > 100) errors.owners = "Ownership adds up to more than 100%.";

  if (!values.verifyCountries.length) errors.verifyCountries = "Choose at least one country.";
  if (!values.services.length) errors.services = "Choose at least one service.";
  if (values.useCase.trim().length < 20) errors.useCase = "Describe how you'll use verification (20+ characters).";

  getCountryDocuments(company.registrationCountry).forEach((doc) => {
    if (noFiles(values.countryDocs[doc.id])) errors[`countryDoc.${doc.id}`] = `Upload the ${doc.label}.`;
  });
  return errors;
}

export function validateAgreements(values) {
  const errors = {};
  AGREEMENTS.forEach((agreement) => {
    if (!values.accepted[agreement.id]) errors[`agreement.${agreement.id}`] = `Accept the ${agreement.title}.`;
  });
  if (blank(values.signerName)) errors.signerName = "Enter the name of the person accepting.";
  if (blank(values.signerTitle)) errors.signerTitle = "Enter their job title.";
  if (blank(values.plan)) errors.plan = "Choose a plan.";
  return errors;
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;

// The checks PR-025 runs before a production request can be sent.
export function getRequirements(state) {
  const companyDone = !hasErrors(validateCompany(state.company));
  const businessErrors = validateBusiness(state.business, state.company);
  const countryDocsDone = !Object.keys(businessErrors).some((key) => key.startsWith("countryDoc."));
  const documentsDone = !Object.keys(businessErrors).some((key) => !key.startsWith("countryDoc."));
  const agreementErrors = validateAgreements(state.agreements);
  return [
    { id: "company", label: "Company information", done: companyDone, to: "/onboarding/company" },
    { id: "documents", label: "Business documents and details", done: documentsDone, to: "/onboarding/business" },
    {
      id: "contact",
      label: "Email and phone verified",
      done: state.status !== "Registration Pending",
      to: "/settings/profile",
    },
    {
      id: "agreements",
      label: "Agreements accepted",
      done: !Object.keys(agreementErrors).some((key) => key.startsWith("agreement.") || key.startsWith("signer")),
      to: "/onboarding/agreements",
    },
    { id: "plan", label: "Plan selected", done: !agreementErrors.plan, to: "/onboarding/agreements" },
    {
      id: "country",
      label: "Country-specific documents",
      done: countryDocsDone,
      to: "/onboarding/business#country-documents",
    },
  ];
}

export function getStepState(state) {
  const requirements = getRequirements(state);
  const done = (ids) => ids.every((id) => requirements.find((item) => item.id === id).done);
  return {
    company: done(["company"]),
    business: done(["documents", "country"]),
    agreements: done(["agreements", "plan"]),
    review: Boolean(state.submittedAt) && !STATUSES[state.status]?.editable,
  };
}

// Focuses the first field with an error, in page order.
export function focusFirstError(errors) {
  const first = Object.keys(errors)[0];
  if (!first) return;
  requestAnimationFrame(() => {
    const field = document.querySelector(`[name="${CSS.escape(first)}"]`);
    field?.focus();
    field?.scrollIntoView({ block: "center", behavior: "smooth" });
  });
}
