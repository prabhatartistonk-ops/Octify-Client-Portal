/*
  Demo business verification (KYB) cases for the UI phase (PR-451, PR-452).
  Harbour Retail is the fictional case from the TSAD: a passed identity check can't approve the business
  while an owner's file and the signing authority are missing.
*/
import { DEMO_USER } from "../../../lib/demoData";

const NOW = Date.now();
const hoursAgo = (hours) => new Date(NOW - hours * 60 * 60 * 1000).toISOString();

// Business workflows with a KYB step. The Workflows module builds their full setup from these.
export const KYB_WORKFLOWS = [
  { id: "wf_business", name: "Business onboarding (KYB)", version: 2 },
  { id: "wf_merchant", name: "Merchant onboarding (KYB)", version: 1 },
];

const BASE_CASES = [
  {
    id: "kyb_1045",
    ref: "BIZ-2045",
    business: "Kilimanjaro Fresh Foods Ltd",
    registrationNumber: null,
    jurisdiction: "TZ",
    workspace: "ws_savings",
    workflow: "wf_merchant",
    workflowVersion: 1,
    status: "waiting",
    reviewer: null,
    createdAt: hoursAgo(1),
    expiresAt: new Date(NOW + 71 * 60 * 60 * 1000).toISOString(),
    url: "https://verify.octify.example/b/kyb_1045",
    registration: [],
    documents: [],
    parties: [{ id: "p1", kind: "company", name: "Kilimanjaro Fresh Foods Ltd", subject: true }],
    links: [],
    representatives: [],
    discrepancies: [],
    history: [{ at: hoursAgo(1), actor: DEMO_USER.name, action: "Case created", note: "Link sent to the business" }],
  },
  {
    id: "kyb_1044",
    ref: "BIZ-2044",
    business: "Harbour Retail Ltd",
    registrationNumber: "CS-0482219",
    jurisdiction: "GH",
    workspace: "ws_savings",
    workflow: "wf_business",
    workflowVersion: 2,
    status: "open",
    reviewer: DEMO_USER.id,
    createdAt: hoursAgo(5),
    registration: [
      { label: "Registered name", submitted: "Harbour Retail Ltd", evidence: "Harbour Retail Ltd", result: "Passed" },
      { label: "Registration number", submitted: "CS-0482219", evidence: "CS-0482219", result: "Passed" },
      { label: "Jurisdiction", submitted: "Ghana", evidence: "Ghana", result: "Passed" },
      {
        label: "Registered address",
        submitted: "12 Liberation Road, Accra",
        evidence: "12 Liberation Rd, Accra",
        result: "Passed",
      },
      { label: "Date of incorporation", submitted: "04/03/2019", evidence: "04/03/2019", result: "Passed" },
    ],
    documents: [
      {
        id: "doc_1",
        name: "Certificate of incorporation",
        about: "Harbour Retail Ltd",
        result: "Passed",
        note: "Number and name match the submitted details.",
      },
      {
        id: "doc_2",
        name: "Shareholder register",
        about: "Harbour Retail Ltd",
        result: "Passed",
        note: "Harbour Group Ltd holds 100% of shares.",
      },
      {
        id: "doc_3",
        name: "Ownership record",
        about: "Harbour Group Ltd",
        result: "More Information Needed",
        note: "Names two owners. One owner's identity file is missing.",
      },
      {
        id: "doc_4",
        name: "Board resolution (signing authority)",
        about: "Harbour Retail Ltd",
        result: "More Information Needed",
        note: "Not submitted yet.",
        missing: true,
      },
    ],
    parties: [
      { id: "p1", kind: "company", name: "Harbour Retail Ltd", subject: true },
      { id: "p2", kind: "company", name: "Harbour Group Ltd" },
      { id: "p3", kind: "person", name: "Kwesi Mensah", evidence: "Passed" },
      {
        id: "p4",
        kind: "person",
        name: "Abena Owusu",
        evidence: "More Information Needed",
        flag: "Identity file missing",
      },
      { id: "p5", kind: "person", name: "Yaw Boateng", evidence: "Passed" },
    ],
    links: [
      { from: "p2", to: "p1", type: "owns", share: 100, source: "Shareholder register", since: "2019-03-04" },
      { from: "p3", to: "p2", type: "owns", share: 60, source: "Ownership record", since: "2020-01-15" },
      { from: "p4", to: "p2", type: "owns", share: 40, source: "Ownership record", since: "2020-01-15" },
      { from: "p5", to: "p1", type: "signs", source: "Not provided yet", since: null },
    ],
    representatives: [
      {
        party: "p5",
        role: "Director, signs for the business",
        identity: "Passed",
        session: "ses_8f0d11",
        authority: "More Information Needed",
        authorityNote: "Board resolution not submitted.",
      },
    ],
    discrepancies: [
      {
        id: "d1",
        issue: "Abena Owusu (40% owner of Harbour Group Ltd) has no identity file.",
        area: "Ownership",
        resolved: null,
      },
      { id: "d2", issue: "Yaw Boateng's signing authority isn't confirmed.", area: "Representatives", resolved: null },
    ],
    history: [
      { at: hoursAgo(5), actor: "Customer", action: "Case submitted", note: "4 documents, 5 parties" },
      { at: hoursAgo(4.8), actor: "System", action: "Checks finished", note: "2 items need more information" },
      { at: hoursAgo(4), actor: "Neha Sharma", action: "Assigned", note: `To ${DEMO_USER.name}` },
    ],
  },
  {
    id: "kyb_1043",
    ref: "BIZ-2043",
    business: "Meridian Holdings Ltd",
    registrationNumber: "RC-1190374",
    jurisdiction: "NG",
    workspace: "ws_savings",
    workflow: "wf_business",
    workflowVersion: 2,
    status: "open",
    reviewer: null,
    createdAt: hoursAgo(9),
    registration: [
      {
        label: "Registered name",
        submitted: "Meridian Holdings Ltd",
        evidence: "Meridian Holdings Limited",
        result: "Passed",
      },
      { label: "Registration number", submitted: "RC-1190374", evidence: "RC-1190374", result: "Passed" },
      { label: "Jurisdiction", submitted: "Nigeria", evidence: "Nigeria", result: "Passed" },
    ],
    documents: [
      { id: "doc_1", name: "CAC certificate", about: "Meridian Holdings Ltd", result: "Passed", note: "" },
      { id: "doc_2", name: "Shareholder register", about: "Meridian Holdings Ltd", result: "Passed", note: "" },
      { id: "doc_3", name: "Shareholder register", about: "Pinecrest Ventures Ltd", result: "Passed", note: "" },
    ],
    parties: [
      { id: "p1", kind: "company", name: "Meridian Holdings Ltd", subject: true },
      { id: "p2", kind: "company", name: "Pinecrest Ventures Ltd", flag: "Circular ownership" },
      { id: "p3", kind: "person", name: "Chioma Eze", evidence: "Passed" },
    ],
    links: [
      { from: "p2", to: "p1", type: "owns", share: 70, source: "Shareholder register", since: "2021-06-01" },
      { from: "p1", to: "p2", type: "owns", share: 55, source: "Shareholder register", since: "2022-02-10" },
      { from: "p3", to: "p1", type: "owns", share: 30, source: "Shareholder register", since: "2021-06-01" },
      { from: "p3", to: "p1", type: "signs", source: "Board resolution", since: "2021-06-01" },
    ],
    representatives: [
      {
        party: "p3",
        role: "Managing director",
        identity: "Passed",
        session: null,
        authority: "Passed",
        authorityNote: "Board resolution dated 01/06/2021.",
      },
    ],
    discrepancies: [
      {
        id: "d1",
        issue: "Meridian Holdings and Pinecrest Ventures own each other. Beneficial owners can't be traced.",
        area: "Ownership",
        resolved: null,
      },
    ],
    history: [
      { at: hoursAgo(9), actor: "Customer", action: "Case submitted", note: "3 documents, 3 parties" },
      { at: hoursAgo(8.9), actor: "System", action: "Checks finished", note: "Circular ownership flagged" },
    ],
  },
  {
    id: "kyb_1041",
    ref: "BIZ-2041",
    business: "Lakeview Logistics Ltd",
    registrationNumber: "TZ-BRELA-552810",
    jurisdiction: "TZ",
    workspace: "ws_savings",
    workflow: "wf_merchant",
    workflowVersion: 1,
    status: "information",
    reviewer: "usr_kavya",
    createdAt: hoursAgo(30),
    registration: [
      {
        label: "Registered name",
        submitted: "Lakeview Logistics Ltd",
        evidence: "Lakeview Logistic Ltd",
        result: "More Information Needed",
      },
      { label: "Registration number", submitted: "552810", evidence: "552810", result: "Passed" },
      { label: "Jurisdiction", submitted: "Tanzania", evidence: "Tanzania", result: "Passed" },
    ],
    documents: [
      {
        id: "doc_1",
        name: "BRELA certificate",
        about: "Lakeview Logistics Ltd",
        result: "More Information Needed",
        note: "Name spelled differently from the application.",
      },
    ],
    parties: [
      { id: "p1", kind: "company", name: "Lakeview Logistics Ltd", subject: true },
      { id: "p2", kind: "person", name: "Baraka Mollel", evidence: "Passed" },
    ],
    links: [
      { from: "p2", to: "p1", type: "owns", share: 100, source: "Memorandum of association", since: "2018-09-12" },
      { from: "p2", to: "p1", type: "signs", source: "Memorandum of association", since: "2018-09-12" },
    ],
    representatives: [
      {
        party: "p2",
        role: "Owner and director",
        identity: "Passed",
        session: null,
        authority: "Passed",
        authorityNote: "Named as director in the memorandum.",
      },
    ],
    discrepancies: [
      {
        id: "d1",
        issue: "Registered name on the certificate is spelled differently.",
        area: "Registration",
        resolved: null,
      },
    ],
    request: {
      at: hoursAgo(26),
      by: "Kavya Iyer",
      items: ["BRELA certificate"],
      message: "Please upload a certificate showing the exact registered name.",
    },
    history: [
      { at: hoursAgo(30), actor: "Customer", action: "Case submitted", note: "1 document, 2 parties" },
      {
        at: hoursAgo(26),
        actor: "Kavya Iyer",
        action: "Requested more information",
        note: "BRELA certificate with the exact name",
      },
    ],
  },
  {
    id: "kyb_1038",
    ref: "BIZ-2038",
    business: "Sunrise Agro Traders Pvt Ltd",
    registrationNumber: "U01100MH2017PTC291234",
    jurisdiction: "IN",
    workspace: "ws_savings",
    workflow: "wf_business",
    workflowVersion: 2,
    status: "approved",
    reviewer: "usr_neha",
    createdAt: hoursAgo(72),
    registration: [
      {
        label: "Registered name",
        submitted: "Sunrise Agro Traders Pvt Ltd",
        evidence: "Sunrise Agro Traders Private Limited",
        result: "Passed",
      },
      { label: "CIN", submitted: "U01100MH2017PTC291234", evidence: "U01100MH2017PTC291234", result: "Passed" },
      { label: "Jurisdiction", submitted: "India", evidence: "India", result: "Passed" },
    ],
    documents: [
      {
        id: "doc_1",
        name: "Certificate of incorporation",
        about: "Sunrise Agro Traders Pvt Ltd",
        result: "Passed",
        note: "",
      },
      { id: "doc_2", name: "Register of members", about: "Sunrise Agro Traders Pvt Ltd", result: "Passed", note: "" },
    ],
    parties: [
      { id: "p1", kind: "company", name: "Sunrise Agro Traders Pvt Ltd", subject: true },
      { id: "p2", kind: "person", name: "Meera Joshi", evidence: "Passed" },
      { id: "p3", kind: "person", name: "Rakesh Joshi", evidence: "Passed" },
    ],
    links: [
      { from: "p2", to: "p1", type: "owns", share: 50, source: "Register of members", since: "2017-04-20" },
      { from: "p3", to: "p1", type: "owns", share: 50, source: "Register of members", since: "2017-04-20" },
      { from: "p2", to: "p1", type: "signs", source: "Board resolution", since: "2017-04-20" },
    ],
    representatives: [
      {
        party: "p2",
        role: "Director",
        identity: "Passed",
        session: "ses_8f1d77",
        authority: "Passed",
        authorityNote: "Board resolution dated 20/04/2017.",
      },
    ],
    discrepancies: [],
    decision: { status: "approved", by: "Neha Sharma", at: hoursAgo(60), reason: "All checks passed", note: "" },
    history: [
      { at: hoursAgo(72), actor: "Customer", action: "Case submitted", note: "2 documents, 3 parties" },
      { at: hoursAgo(60), actor: "Neha Sharma", action: "Approved", note: "All checks passed" },
    ],
  },
  {
    id: "kyb_1035",
    ref: "BIZ-2035",
    business: "Coral Bay Imports Ltd",
    registrationNumber: "JM-77120",
    jurisdiction: "JM",
    workspace: "ws_loans",
    workflow: "wf_merchant",
    workflowVersion: 1,
    status: "rejected",
    reviewer: "usr_kavya",
    createdAt: hoursAgo(120),
    registration: [
      { label: "Registered name", submitted: "Coral Bay Imports Ltd", evidence: "Not found", result: "Failed" },
      { label: "Registration number", submitted: "JM-77120", evidence: "Not found", result: "Failed" },
    ],
    documents: [
      {
        id: "doc_1",
        name: "Certificate of incorporation",
        about: "Coral Bay Imports Ltd",
        result: "Failed",
        note: "Number doesn't exist in the official register.",
      },
    ],
    parties: [
      { id: "p1", kind: "company", name: "Coral Bay Imports Ltd", subject: true },
      { id: "p2", kind: "person", name: "Devon Grant", evidence: "Passed" },
    ],
    links: [{ from: "p2", to: "p1", type: "signs", source: "Letter of authority", since: "2025-11-02" }],
    representatives: [
      {
        party: "p2",
        role: "Authorised signatory",
        identity: "Passed",
        session: null,
        authority: "Failed",
        authorityNote: "Letter signed by a person not on the register.",
      },
    ],
    discrepancies: [
      {
        id: "d1",
        issue: "Registration number not found in the official register.",
        area: "Registration",
        resolved: {
          by: "Kavya Iyer",
          at: hoursAgo(110),
          note: "Confirmed with the registry search.",
          evidence: "Registry search result",
        },
      },
    ],
    decision: {
      status: "rejected",
      by: "Kavya Iyer",
      at: hoursAgo(110),
      reason: "Registration not found",
      note: "Registry search shows no such company.",
    },
    history: [
      { at: hoursAgo(120), actor: "Customer", action: "Case submitted", note: "1 document, 2 parties" },
      { at: hoursAgo(110), actor: "Kavya Iyer", action: "Rejected", note: "Registration not found" },
    ],
  },
];

/*
  More cases for the Loan Applications and Credit Cards workspaces, so every workspace has business
  verifications to show. Each copies one case above with a new business, country and age.
*/
function copyCase(baseId, { id, ref, business, registrationNumber, jurisdiction, workspace, hours }) {
  const base = BASE_CASES.find((item) => item.id === baseId);
  const shift = (iso) =>
    new Date(new Date(iso).getTime() - new Date(base.createdAt).getTime() + NOW - hours * 3600000).toISOString();
  const copy = JSON.parse(JSON.stringify(base));
  return {
    ...copy,
    id,
    ref,
    business,
    registrationNumber: base.registrationNumber ? registrationNumber : null,
    jurisdiction,
    workspace,
    createdAt: hoursAgo(hours),
    expiresAt: copy.expiresAt ? shift(copy.expiresAt) : undefined,
    url: copy.url ? `https://verify.octify.example/b/${id}` : undefined,
    parties: copy.parties.map((party) => (party.subject ? { ...party, name: business } : party)),
    registration: copy.registration.map((row) =>
      row.label === "Registered name"
        ? { ...row, submitted: business, evidence: row.evidence === "Not found" ? row.evidence : business }
        : row.label === "Registration number" && registrationNumber
          ? {
              ...row,
              submitted: registrationNumber,
              evidence: row.evidence === "Not found" ? row.evidence : registrationNumber,
            }
          : row,
    ),
    documents: copy.documents.map((doc) => (doc.about === base.business ? { ...doc, about: business } : doc)),
    decision: copy.decision ? { ...copy.decision, at: shift(copy.decision.at) } : undefined,
    history: copy.history.map((event) => ({ ...event, at: shift(event.at) })),
  };
}

const MORE_CASES = [
  copyCase("kyb_1044", {
    id: "kyb_1050",
    ref: "BIZ-2050",
    business: "Mwanza Agro Traders Ltd",
    registrationNumber: "TZ-118204",
    jurisdiction: "TZ",
    workspace: "ws_loans",
    hours: 3,
  }),
  copyCase("kyb_1041", {
    id: "kyb_1049",
    ref: "BIZ-2049",
    business: "Kumasi Textile Mills Ltd",
    registrationNumber: "CS-0519934",
    jurisdiction: "GH",
    workspace: "ws_loans",
    hours: 20,
  }),
  copyCase("kyb_1038", {
    id: "kyb_1040",
    ref: "BIZ-2040",
    business: "Lagos Logistics Hub Ltd",
    registrationNumber: "RC-1928374",
    jurisdiction: "NG",
    workspace: "ws_loans",
    hours: 90,
  }),
  copyCase("kyb_1043", {
    id: "kyb_1048",
    ref: "BIZ-2048",
    business: "Bengaluru Tech Supplies Pvt Ltd",
    registrationNumber: "U72900KA2019PTC1",
    jurisdiction: "IN",
    workspace: "ws_cards",
    hours: 7,
  }),
  copyCase("kyb_1045", {
    id: "kyb_1047",
    ref: "BIZ-2047",
    business: "Arusha Safari Outfitters Ltd",
    registrationNumber: null,
    jurisdiction: "TZ",
    workspace: "ws_cards",
    hours: 2,
  }),
  copyCase("kyb_1038", {
    id: "kyb_1039",
    ref: "BIZ-2039",
    business: "Austin Hardware Supply Co",
    registrationNumber: "TX-0801552",
    jurisdiction: "US",
    workspace: "ws_cards",
    hours: 75,
  }),
  copyCase("kyb_1035", {
    id: "kyb_1036",
    ref: "BIZ-2036",
    business: "Montego Freight Ltd",
    registrationNumber: "JM-80412",
    jurisdiction: "JM",
    workspace: "ws_cards",
    hours: 140,
  }),
];

export const DEMO_KYB_CASES = [...BASE_CASES, ...MORE_CASES].sort(
  (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
);
