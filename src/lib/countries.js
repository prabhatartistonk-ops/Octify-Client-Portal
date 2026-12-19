/*
  Countries for registration and phone numbers.
  Octify's planned markets come first (PR-083), then other common countries.
  Temporary static list for the UI phase; it will come from the API later.
*/
export const COUNTRIES = [
  { code: "IN", name: "India", dial: "+91" },
  { code: "LR", name: "Liberia", dial: "+231" },
  { code: "TZ", name: "Tanzania", dial: "+255" },
  { code: "GH", name: "Ghana", dial: "+233" },
  { code: "NG", name: "Nigeria", dial: "+234" },
  { code: "BS", name: "The Bahamas", dial: "+1 242" },
  { code: "CU", name: "Cuba", dial: "+53" },
  { code: "BB", name: "Barbados", dial: "+1 246" },
  { code: "DO", name: "Dominican Republic", dial: "+1 809" },
  { code: "TT", name: "Trinidad and Tobago", dial: "+1 868" },
  { code: "JM", name: "Jamaica", dial: "+1 876" },
  { code: "HT", name: "Haiti", dial: "+509" },
  { code: "US", name: "United States", dial: "+1" },
  { code: "AE", name: "United Arab Emirates", dial: "+971" },
  { code: "GB", name: "United Kingdom", dial: "+44" },
  { code: "KE", name: "Kenya", dial: "+254" },
  { code: "ZA", name: "South Africa", dial: "+27" },
  { code: "SG", name: "Singapore", dial: "+65" },
];

export const COUNTRY_OPTIONS = COUNTRIES.map((country) => ({ value: country.code, label: country.name }));

// Full name in the list, short "IN +91" on the closed phone code field.
export const DIAL_CODE_OPTIONS = COUNTRIES.map((country) => ({
  value: country.code,
  label: `${country.name} (${country.dial})`,
  triggerLabel: `${country.code} ${country.dial}`,
}));

export function getCountry(code) {
  return COUNTRIES.find((country) => country.code === code);
}
