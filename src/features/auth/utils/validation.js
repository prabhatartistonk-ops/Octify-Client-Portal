import { AUTH_CONFIG } from "../data/authConfig";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_PATTERN = /^\d{6,14}$/;

function isValidEmail(value) {
  return EMAIL_PATTERN.test(value.trim());
}

function isValidPhone(value) {
  return PHONE_DIGITS_PATTERN.test(value.replace(/[\s-]/g, ""));
}

// Password rules (PR-015).
const PASSWORD_RULES = [
  {
    id: "length",
    label: `At least ${AUTH_CONFIG.passwordMinLength} characters`,
    test: (v) => v.length >= AUTH_CONFIG.passwordMinLength,
  },
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "lower", label: "One lowercase letter", test: (v) => /[a-z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /\d/.test(v) },
  { id: "symbol", label: "One symbol", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

// Shown when a new password doesn't meet the rules, so every rule is named.
const PASSWORD_HINT = `Use at least ${AUTH_CONFIG.passwordMinLength} characters, with an uppercase letter, a lowercase letter, a number and a symbol.`;

function isStrongPassword(password) {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}

const required = (value) => (typeof value === "string" ? value.trim().length > 0 : Boolean(value));

export function validateEmailField(email) {
  if (!required(email)) return "Enter your work email.";
  if (!isValidEmail(email)) return "Enter a valid email, like name@company.com.";
  return "";
}

export function validateNewPassword(password, confirm) {
  const errors = {};
  if (!required(password)) errors.password = "Create a password.";
  else if (!isStrongPassword(password)) errors.password = PASSWORD_HINT;
  if (confirm !== undefined) {
    if (!required(confirm)) errors.confirmPassword = "Confirm your password.";
    else if (confirm !== password) errors.confirmPassword = "Passwords don't match.";
  }
  return errors;
}

// Register form (PR-011). Returns { fieldName: message } for every invalid field.
export function validateRegister(values) {
  const errors = {};
  if (!required(values.fullName)) errors.fullName = "Enter your full name.";
  const emailError = validateEmailField(values.email);
  if (emailError) errors.email = emailError;
  if (!required(values.phone)) errors.phone = "Enter your phone number.";
  else if (!isValidPhone(values.phone)) errors.phone = "Enter a valid phone number, digits only.";
  if (!required(values.companyName)) errors.companyName = "Enter your company name.";
  if (!required(values.country)) errors.country = "Select your country.";
  Object.assign(errors, validateNewPassword(values.password));
  if (!values.acceptTerms) errors.acceptTerms = "Accept the terms and privacy policy to continue.";
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
