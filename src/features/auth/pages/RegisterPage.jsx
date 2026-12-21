import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../../../components/ui/Alert";
import { Button } from "../../../components/ui/Button";
import { Checkbox } from "../../../components/ui/Checkbox";
import { Input } from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Select";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { COUNTRY_OPTIONS, getCountry } from "../../../lib/countries";
import { TextLink } from "../components/AuthBits";
import { AuthLayout } from "../components/AuthLayout";
import { PasswordInput } from "../components/PasswordInput";
import { PasswordStrength } from "../components/PasswordStrength";
import { PhoneInput } from "../components/PhoneInput";
import { authMockService } from "../data/authMockService";
import { useAuthStore } from "../stores/useAuthStore";
import { getAuthErrorMessage } from "../utils/authErrors";
import { hasErrors, validateRegister } from "../utils/validation";

const INITIAL_VALUES = {
  fullName: "",
  email: "",
  phoneCountry: "IN",
  phone: "",
  companyName: "",
  country: "",
  password: "",
  acceptTerms: false,
};

// Field order, used to focus the first invalid field after submit.
const FIELD_ORDER = ["fullName", "email", "phone", "companyName", "country", "password", "acceptTerms"];

// Create account (PR-011, PR-013). Next step: verify email, then phone.
export default function RegisterPage() {
  const navigate = useNavigate();
  const startVerification = useAuthStore((state) => state.startVerification);
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef(null);
  const register = useAsyncAction(authMockService.register);

  function setField(name, value) {
    const next = { ...values, [name]: value };
    // Picking a country also sets the phone code, until the user changes it themselves.
    if (name === "country" && values.phoneCountry === INITIAL_VALUES.phoneCountry && getCountry(value)) {
      next.phoneCountry = value;
    }
    setValues(next);
    if (submitted) setErrors(validateRegister(next));
  }

  function focusFirstError(nextErrors) {
    const first = FIELD_ORDER.find((name) => nextErrors[name]);
    formRef.current?.querySelector(`[name="${first}"]`)?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    const nextErrors = validateRegister(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      focusFirstError(nextErrors);
      return;
    }
    const dial = getCountry(values.phoneCountry)?.dial ?? "";
    const result = await register.run({ email: values.email, phone: `${dial} ${values.phone}` });
    if (!result.ok) return;
    startVerification(result.data);
    navigate("/verify-email");
  }

  return (
    <AuthLayout
      width="wide"
      title="Create your account"
      description="Start free in Sandbox. Production opens after business verification."
      footer={
        <>
          Already registered? <TextLink to="/login">Sign in</TextLink>
        </>
      }
    >
      {register.error && (
        <Alert tone="danger" className="mb-6 short:mb-4">
          {getAuthErrorMessage(register.error)}
        </Alert>
      )}

      <form ref={formRef} noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 short:gap-3.5">
        <div className="grid gap-5 sm:grid-cols-2 short:gap-3.5">
          <Input
            label="Full name"
            name="fullName"
            autoComplete="name"
            placeholder="Your full name"
            value={values.fullName}
            onChange={(event) => setField("fullName", event.target.value)}
            error={errors.fullName}
            required
          />
          <Input
            label="Work email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={values.email}
            onChange={(event) => setField("email", event.target.value)}
            error={errors.email}
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2 short:gap-3.5">
          <Input
            label="Company name"
            name="companyName"
            autoComplete="organization"
            placeholder="Registered company name"
            value={values.companyName}
            onChange={(event) => setField("companyName", event.target.value)}
            error={errors.companyName}
            required
          />
          <Select
            label="Country"
            name="country"
            placeholder="Select country"
            options={COUNTRY_OPTIONS}
            searchable
            searchPlaceholder="Search countries"
            value={values.country}
            onChange={(value) => setField("country", value)}
            error={errors.country}
            required
          />
        </div>

        <PhoneInput
          name="phone"
          placeholder="98765 43210"
          countryCode={values.phoneCountry}
          onCountryChange={(code) => setField("phoneCountry", code)}
          value={values.phone}
          onChange={(event) => setField("phone", event.target.value)}
          error={errors.phone}
          required
        />

        <div>
          <PasswordInput
            label="Password"
            name="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={values.password}
            onChange={(event) => setField("password", event.target.value)}
            error={errors.password}
            required
          />
          <PasswordStrength password={values.password} />
        </div>

        <Checkbox
          name="acceptTerms"
          checked={values.acceptTerms}
          onChange={(event) => setField("acceptTerms", event.target.checked)}
          error={errors.acceptTerms}
          label={
            <span className="text-[0.8125rem]">
              I agree to Octify's <span className="text-ink underline underline-offset-2">Terms of Service</span> and{" "}
              <span className="text-ink underline underline-offset-2">Privacy Policy</span>.
            </span>
          }
        />

        <Button type="submit" size="lg" fullWidth loading={register.loading}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
