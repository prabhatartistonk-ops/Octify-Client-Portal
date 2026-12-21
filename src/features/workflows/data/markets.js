/*
  Markets and identity documents a workflow can accept (PR-051, PR-082 to PR-087).
  A market holds its languages, currencies, services, local rules, data residency, retention and status (PR-082).
  A document holds its type, sides, OCR fields, number format, expiry and validation rules, methods, languages
  and versions (PR-084 to PR-086). available: false = not enabled for this account, or switched off by Octify
  (PR-087), so it can't be chosen. validated: false = still being validated before commercial activation (PR-083).
  Demo data for the UI phase; the list comes from the API later.
*/

const CARD_FIELDS = {
  required: ["Full name", "Date of birth", "Document number"],
  optional: ["Gender", "Address", "Expiry date"],
};
const PASSPORT_FIELDS = {
  required: ["Full name", "Date of birth", "Document number", "Nationality", "Expiry date", "MRZ data"],
  optional: ["Gender", "Place of birth", "Issue date", "Issuing authority"],
};

function version(name, extra = {}) {
  return {
    name,
    layout: "Standard layout for this version",
    security: ["Printed layout and fonts", "Photo zone", "Number format"],
    ...extra,
  };
}

function doc(id, label, type, extra = {}) {
  const passport = type === "Passport";
  return {
    id,
    label,
    type,
    sides: passport ? "Personal details page" : "Front and back",
    fields: passport ? PASSPORT_FIELDS : CARD_FIELDS,
    numberFormat: passport
      ? "Letters and digits, checked with the MRZ check digits"
      : "Checked against the issuer's format",
    expiry: passport
      ? "Must be valid on the day of capture"
      : "Must be valid on the day of capture, where an expiry date is printed",
    validation: passport
      ? ["Date formats", "Number format", "MRZ checksums", "Logical dates"]
      : ["Date formats", "Number format", "Required fields", "Logical dates", "Front and back match"],
    methods: ["Image analysis", "OCR"],
    versions: [version("Current")],
    available: true,
    validated: true,
    ...extra,
  };
}

const card = (id, label, extra) => doc(id, label, "Identity card", extra);
const licence = (id, label = "Driving Licence", extra) => doc(id, label, "Driving licence", extra);
const passport = (id, extra) => doc(id, "Passport", "Passport", extra);

const market = (code, name, details) => ({
  code,
  name,
  available: true,
  currencies: [],
  services: ["document", "ocr", "liveness", "face", "email", "phone", "device", "questionnaire", "age", "address"],
  localRequirements: [],
  residency: "Stored in Octify's primary region",
  retention: "Set by your company's retention settings, within legal limits",
  ...details,
});

export const MARKETS = [
  market("IN", "India", {
    languages: ["English", "Hindi"],
    currencies: ["INR"],
    services: [
      "document",
      "ocr",
      "government",
      "liveness",
      "face",
      "email",
      "phone",
      "device",
      "questionnaire",
      "age",
      "address",
      "video",
    ],
    localRequirements: [
      "Aadhaar numbers are masked except the last 4 digits",
      "Government checks need the customer's authorisation",
    ],
    residency: "Stored in India",
    documents: [
      card("aadhaar", "Aadhaar", {
        numberFormat: "12 digits, shown masked (XXXX XXXX 1234)",
        expiry: "No expiry date is printed, so expiry isn't checked",
        methods: ["Image analysis", "OCR", "Government database"],
        languages: ["English", "Hindi"],
        versions: [
          version("2019 layout", {
            layout: "Photo on the left, QR code on the back",
            security: ["QR code", "Printed layout and fonts", "Photo zone"],
          }),
          version("Older layout", {
            layout: "Photo on the left, address on the back",
            security: ["Printed layout and fonts", "Photo zone"],
            capture: "Front and back; the back must show the full address",
          }),
        ],
      }),
      card("pan", "PAN card", {
        sides: "Front",
        fields: { required: ["Full name", "Date of birth", "Document number"], optional: ["Issuing authority"] },
        numberFormat: "10 characters: 5 letters, 4 digits, 1 letter",
        expiry: "No expiry date is printed, so expiry isn't checked",
        methods: ["Image analysis", "OCR", "Government database"],
        note: "Back side subject to version validation",
      }),
      passport("in_passport", { languages: ["English", "Hindi"] }),
      licence("in_dl"),
      card("in_voter", "Voter ID", {
        numberFormat: "3 letters and 7 digits",
        expiry: "No expiry date is printed, so expiry isn't checked",
      }),
    ],
  }),
  market("NG", "Nigeria", {
    languages: ["English"],
    currencies: ["NGN"],
    localRequirements: ["The NIN is treated as a personal ID number"],
    documents: [
      card("nin", "NIN slip", {
        sides: "Front",
        numberFormat: "11 digits",
        note: "Or a supported document containing the NIN",
      }),
      licence("ng_dl"),
      card("ng_voter", "Voter Card"),
      passport("ng_passport"),
    ],
  }),
  market("GH", "Ghana", {
    languages: ["English"],
    currencies: ["GHS"],
    documents: [
      card("ghana_card", "Ghana Card", { numberFormat: "GHA-, 9 digits and a check digit" }),
      passport("gh_passport"),
    ],
  }),
  market("TZ", "Tanzania", {
    languages: ["English", "Swahili"],
    currencies: ["TZS"],
    documents: [card("nida", "NIDA ID", { numberFormat: "20 digits" }), licence("tz_dl"), passport("tz_passport")],
  }),
  market("ZAN", "Zanzibar", {
    languages: ["Swahili", "English"],
    currencies: ["TZS"],
    localRequirements: ["Has its own configuration, separate from mainland Tanzania"],
    residency: "Stored in Octify's primary region",
    documents: [card("zan_id", "Zanzibar ID"), passport("zan_passport")],
  }),
  market("JM", "Jamaica", {
    languages: ["English"],
    currencies: ["JMD"],
    documents: [
      card("jm_voter", "Voter ID"),
      passport("jm_passport"),
      licence("jm_dl"),
      card("jm_nids", "National Identification Card (NIDS)", {
        available: false,
        validated: false,
        note: "Subject to validation and availability",
      }),
    ],
  }),
  market("US", "United States", {
    languages: ["English", "Spanish"],
    currencies: ["USD"],
    services: [
      "document",
      "ocr",
      "liveness",
      "face",
      "email",
      "phone",
      "device",
      "questionnaire",
      "age",
      "address",
      "video",
    ],
    documents: [passport("us_passport"), licence("us_dl", "Driver's Licence"), card("us_state", "State ID")],
  }),
  ...[
    [
      "LR",
      "Liberia",
      ["English"],
      ["LRD", "USD"],
      [card("lr_id", "National ID"), passport("lr_passport"), licence("lr_dl")],
    ],
    [
      "BS",
      "The Bahamas",
      ["English"],
      ["BSD"],
      [passport("bs_passport"), licence("bs_dl"), card("bs_voter", "Voter ID")],
    ],
    ["CU", "Cuba", ["Spanish"], ["CUP"], [card("cu_id", "National ID"), passport("cu_passport"), licence("cu_dl")]],
    [
      "BB",
      "Barbados",
      ["English"],
      ["BBD"],
      [card("bb_id", "Trident ID Card"), passport("bb_passport"), licence("bb_dl")],
    ],
    [
      "DO",
      "Dominican Republic",
      ["Spanish"],
      ["DOP"],
      [card("do_id", "Cédula de Identidad y Electoral"), passport("do_passport"), licence("do_dl")],
    ],
    [
      "TT",
      "Trinidad and Tobago",
      ["English"],
      ["TTD"],
      [card("tt_id", "National Identification Card"), passport("tt_passport"), licence("tt_dp", "Driving Permit")],
    ],
    [
      "HT",
      "Haiti",
      ["French", "Haitian Creole"],
      ["HTG"],
      [card("ht_cin", "National ID (CIN)"), passport("ht_passport"), licence("ht_dl")],
    ],
  ].map(([code, name, languages, currencies, documents]) =>
    market(code, name, {
      available: false,
      languages,
      currencies,
      documents: documents.map((item) => ({ ...item, available: false, validated: false })),
    }),
  ),
];

export const marketOf = (code) => MARKETS.find((item) => item.code === code);

// Name of a market. Zanzibar has its own market code, so this is used instead of the country list.
export const marketName = (code) => marketOf(code)?.name ?? code;

export function documentOf(code, documentId) {
  return marketOf(code)?.documents.find((item) => item.id === documentId);
}

export const isDocumentAvailable = (code, documentId) => {
  const found = marketOf(code);
  return Boolean(found?.available && documentOf(code, documentId)?.available !== false);
};

// Which accepted markets offer a step that only some markets have (PR-112).
export const marketsWithService = (codes, service) =>
  codes.filter((code) => marketOf(code)?.services.includes(service));
