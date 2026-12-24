/*
  Demo verification records for the UI phase. The newest ones are the shared list in lib/demoData.js
  (also shown on the Dashboard); older ones are generated with a fixed seed, so they never change.
  buildDetail() derives every result from the record, so the list, details, report and export agree.
*/
import { DEMO_TEAM, DEMO_USER, DEMO_VERIFICATIONS, DEMO_WORKFLOWS } from "../../../lib/demoData";
import { getCountry } from "../../../lib/countries";
import { DOCUMENT_TYPES, FINAL_STATUSES, SERVICES } from "./verificationsConfig";

const NOW = Date.now();
const MINUTE = 60 * 1000;

function seeded(text) {
  let seed = [...text].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 11);
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

const pick = (random, list) => list[Math.floor(random() * list.length)];

const PEOPLE = {
  IN: ["Priya Nair", "Arjun Malhotra", "Sneha Kulkarni", "Imran Qureshi", "Deepa Menon", "Karan Bedi"],
  NG: ["Tunde Adeyemi", "Ngozi Eze", "Ibrahim Musa", "Funmi Bello"],
  GH: ["Kofi Asante", "Efua Owusu", "Yaw Darko"],
  TZ: ["Baraka Mollel", "Rehema Juma", "Juma Kassim"],
  US: ["Daniel Brooks", "Olivia Martin", "Marcus Lee"],
  JM: ["Andre Campbell", "Tanya Williams", "Rohan Clarke"],
};

const DOCS_BY_COUNTRY = {
  IN: ["aadhaar", "pan", "passport"],
  NG: ["nin", "passport", "driving_licence"],
  GH: ["ghana_card", "passport"],
  TZ: ["nida", "passport"],
  US: ["us_dl", "passport"],
  JM: ["jm_voter", "passport", "driving_licence"],
};

const STATUS_WEIGHTS = [
  ["approved", 44],
  ["rejected", 9],
  ["review", 7],
  ["resubmission", 4],
  ["processing", 3],
  ["inProgress", 5],
  ["pending", 5],
  ["expired", 8],
  ["cancelled", 4],
  ["abandoned", 11],
];

function weighted(random) {
  const total = STATUS_WEIGHTS.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [status, weight] of STATUS_WEIGHTS) {
    roll -= weight;
    if (roll <= 0) return status;
  }
  return "approved";
}

const PUBLISHED = DEMO_WORKFLOWS.filter((workflow) => workflow.status === "Published");
const REVIEWERS = DEMO_TEAM.filter((member) => ["Reviewer", "Manager", "Admin"].includes(member.role));
const workflowOf = (id) => DEMO_WORKFLOWS.find((workflow) => workflow.id === id);

function complete(record) {
  const workflow = workflowOf(record.workflow);
  const created = record.createdAt ?? new Date(NOW - record.minutesAgo * MINUTE).toISOString();
  const createdMs = new Date(created).getTime();
  const random = seeded(record.id);
  const finished = ["approved", "rejected"].includes(record.status);
  const total = workflow.steps.length;
  const done = {
    pending: 0,
    inProgress: Math.max(1, Math.floor(total / 2)),
    processing: total,
    resubmission: total,
    review: total,
    approved: total,
    rejected: total,
    expired: 1,
    cancelled: Math.min(1, total),
    abandoned: Math.max(1, Math.floor(total / 3)),
  }[record.status];
  return {
    environment: "sandbox",
    workflowVersion: workflow.version,
    companyId: "cmp_acme",
    reviewer: record.status === "review" ? (record.assignedTo ?? null) : null,
    ...record,
    createdAt: created,
    expiresAt: new Date(createdMs + 24 * 60 * MINUTE).toISOString(),
    completedAt: finished ? new Date(createdMs + Math.round(3 + random() * 6) * MINUTE).toISOString() : null,
    progress: { done, total },
  };
}

function generate(count) {
  const random = seeded("octify-verifications");
  const list = [];
  for (let index = 0; index < count; index += 1) {
    const workflow = pick(random, PUBLISHED);
    const country = pick(random, Object.keys(PEOPLE));
    const status = weighted(random);
    const minutesAgo = 70 + Math.round(index * 95 + random() * 80);
    const reviewed = ["approved", "rejected"].includes(status) && random() < 0.25;
    list.push({
      id: `ses_${(0x8f0a00 - index * 37).toString(16)}`,
      ref: `CUST-${10474 - index}`,
      customerName: pick(random, PEOPLE[country]),
      documentType: pick(random, DOCS_BY_COUNTRY[country]),
      workspace: workflow.workspaceId,
      workflow: workflow.id,
      country,
      status,
      risk:
        status === "rejected"
          ? "High"
          : status === "review"
            ? "Medium"
            : ["approved"].includes(status)
              ? pick(random, ["Low", "Low", "Low", "Medium"])
              : "Unknown",
      assignedTo: status === "review" || reviewed ? pick(random, REVIEWERS).id : undefined,
      reviewedBy: reviewed ? pick(random, REVIEWERS).id : undefined,
      minutesAgo,
    });
  }
  return list;
}

// Extra Manual Review cases so the review queue has unassigned, assigned and escalated work (PR-204, PR-210).
// reviewFlag is the check that needs a person to decide.
const REVIEW_CASES = [
  {
    id: "ses_8f2a10",
    customerName: "Faith Odhiambo",
    documentType: "passport",
    ref: "CUST-10484",
    workspace: "ws_savings",
    workflow: "wf_retail",
    country: "TZ",
    status: "review",
    risk: "High",
    reviewFlag: "document",
    minutesAgo: 18,
  },
  {
    id: "ses_8f2b33",
    customerName: "Sanjay Pillai",
    documentType: "aadhaar",
    ref: "CUST-10485",
    workspace: "ws_savings",
    workflow: "wf_retail",
    country: "IN",
    status: "review",
    risk: "Medium",
    reviewFlag: "face",
    minutesAgo: 95,
  },
  {
    id: "ses_8f2c51",
    customerName: "Adaeze Nwosu",
    documentType: "nin",
    ref: "CUST-10486",
    workspace: "ws_savings",
    workflow: "wf_retail",
    country: "NG",
    status: "review",
    risk: "High",
    reviewFlag: "document",
    assignedTo: "usr_kavya",
    escalation: {
      to: "usr_neha",
      by: "usr_kavya",
      note: "Photo area looks edited. Needs a second opinion before rejecting.",
      at: new Date(NOW - 240 * MINUTE).toISOString(),
    },
    minutesAgo: 300,
  },
  {
    id: "ses_8f2d02",
    customerName: "Grace Kimaro",
    documentType: "nida",
    ref: "CUST-10487",
    workspace: "ws_loans",
    workflow: "wf_loans",
    country: "TZ",
    status: "review",
    risk: "Medium",
    reviewFlag: "address",
    assignedTo: DEMO_USER.id,
    minutesAgo: 130,
  },
  {
    id: "ses_8f2e77",
    customerName: "Leon Campbell",
    documentType: "jm_voter",
    ref: "CUST-10488",
    workspace: "ws_cards",
    workflow: "wf_cards",
    country: "JM",
    status: "review",
    risk: "Medium",
    reviewFlag: "face",
    minutesAgo: 210,
  },
  {
    id: "ses_8f2f14",
    customerName: "Priya Nair",
    documentType: "pan",
    ref: "CUST-10491",
    workspace: "ws_loans",
    workflow: "wf_loans",
    country: "IN",
    status: "review",
    risk: "High",
    reviewFlag: "document",
    minutesAgo: 40,
  },
  {
    id: "ses_8f2f29",
    customerName: "Kwame Boateng",
    documentType: "ghana_card",
    ref: "CUST-10492",
    workspace: "ws_loans",
    workflow: "wf_loans",
    country: "GH",
    status: "review",
    risk: "Medium",
    reviewFlag: "face",
    assignedTo: "usr_kavya",
    minutesAgo: 260,
  },
  {
    id: "ses_8f2f3a",
    customerName: "Emily Carter",
    documentType: "us_dl",
    ref: "CUST-10493",
    workspace: "ws_cards",
    workflow: "wf_cards",
    country: "US",
    status: "review",
    risk: "Medium",
    reviewFlag: "address",
    minutesAgo: 75,
  },
  {
    id: "ses_8f2f4b",
    customerName: "Tunde Bakare",
    documentType: "nin",
    ref: "CUST-10494",
    workspace: "ws_cards",
    workflow: "wf_cards",
    country: "NG",
    status: "review",
    risk: "High",
    reviewFlag: "document",
    assignedTo: "usr_neha",
    minutesAgo: 410,
  },
];

// Video KYC demo (PR-453 to PR-456): an automated rejection with a linked follow-up call, and an AI call
// that was interrupted, so it went to review instead of being approved.
const VIDEO_CASES = [
  {
    id: "ses_8f3010",
    customerName: "Daniel Brooks",
    documentType: "us_dl",
    ref: "CUST-10489",
    workspace: "ws_loans",
    workflow: "wf_loans",
    country: "US",
    status: "rejected",
    risk: "High",
    minutesAgo: 1560,
  },
  {
    id: "ses_8f3011",
    customerName: "Daniel Brooks",
    documentType: "us_dl",
    ref: "CUST-10489",
    workspace: "ws_loans",
    workflow: "wf_video",
    country: "US",
    status: "approved",
    risk: "Low",
    followUpOf: "ses_8f3010",
    minutesAgo: 320,
  },
  {
    id: "ses_8f3012",
    customerName: "Olivia Martin",
    documentType: "us_dl",
    ref: "CUST-10490",
    workspace: "ws_loans",
    workflow: "wf_video",
    country: "US",
    status: "review",
    risk: "Medium",
    reviewFlag: "face",
    minutesAgo: 900,
  },
];

export const DEMO_RECORDS = [...REVIEW_CASES, ...VIDEO_CASES, ...DEMO_VERIFICATIONS, ...generate(46)].map(complete);

// ---------- Detail ----------

const STREETS = {
  IN: "22, MG Road, Indiranagar, Bengaluru 560038",
  NG: "14 Adeola Odeku St, Victoria Island, Lagos",
  GH: "7 Oxford Street, Osu, Accra",
  TZ: "Plot 12, Samora Avenue, Dar es Salaam",
  US: "418 Elm Street, Austin, TX 78701",
  JM: "9 Hope Road, Kingston 10",
};

const QUESTIONNAIRE = [
  { question: "What is the purpose of this account?", answer: "Salary and savings" },
  { question: "Expected monthly deposits", answer: "₹50,000 – ₹1,00,000" },
  { question: "Are you a tax resident of another country?", answer: "No" },
];

function at(record, minutes) {
  return new Date(new Date(record.createdAt).getTime() + minutes * MINUTE).toISOString();
}

// What each status means for each check, in workflow order.
function checkStatuses(record, steps) {
  const random = seeded(`${record.id}-checks`);
  const failing = record.status === "rejected" ? (random() < 0.5 ? "face" : "document") : null;
  return steps.map((step, index) => {
    switch (record.status) {
      case "pending":
        return "Not Started";
      case "inProgress":
        return index < record.progress.done ? "Passed" : index === record.progress.done ? "In Progress" : "Not Started";
      case "processing":
        return index === 0 ? "Passed" : "In Progress";
      case "approved":
        return step === "device" && random() < 0.3 ? "Warning" : "Passed";
      case "rejected":
        return step === failing ? "Failed" : "Passed";
      case "review": {
        const flag = steps.includes(record.reviewFlag) ? record.reviewFlag : "face";
        if (step === flag) return "Manual Review Required";
        // Some reviews come from an outside check that timed out (PR-420, PR-427).
        if (step === "phone" && random() < 0.5) return "Error";
        return step === "device" && flag === "face" ? "Warning" : "Passed";
      }
      case "resubmission":
        return step === "document" ? "Failed" : step === "face" ? "Skipped" : "Passed";
      case "expired":
      case "cancelled":
      case "abandoned":
        return index < record.progress.done ? "Passed" : "Skipped";
      default:
        return "Unavailable";
    }
  });
}

function faceOutcome(status) {
  return {
    Passed: "Match",
    Failed: "No Match",
    "Manual Review Required": "Uncertain",
    Skipped: "Unable to Process",
  }[status];
}

function buildCheck(step, status, record, customer, random) {
  const ran = !["Not Started", "In Progress", "Skipped", "Unavailable"].includes(status);
  const time = (seconds) => (ran ? `${seconds.toFixed(1)} s` : "—");
  const confidence = (base) => (ran ? `${Math.round(base * 100)}%` : "—");
  const doc = DOCUMENT_TYPES[record.documentType];
  const base = { key: step, title: SERVICES[step].label, status };
  switch (step) {
    case "document":
      return {
        ...base,
        title: "Document verification and authenticity",
        summary:
          status === "Failed"
            ? record.status === "resubmission"
              ? "Photo too blurry to read. The customer was asked to capture it again."
              : "Document has expired."
            : status === "Manual Review Required"
              ? "Possible edits near the photo. A person needs to check."
              : ran
                ? "Genuine document, no tampering found."
                : "Waiting for the customer.",
        rows: [
          ["Document", `${doc.label} · ${getCountry(record.country)?.name}`],
          ["Sides captured", ran ? `${doc.sides} of ${doc.sides}` : "—"],
          [
            "Expiry",
            status === "Failed" && record.status === "rejected"
              ? "Expired on 12 Mar 2024"
              : ran
                ? "Valid until 14 Aug 2031"
                : "—",
          ],
          [
            "Anomalies",
            status === "Failed"
              ? record.status === "resubmission"
                ? "Image blur, glare"
                : "Expired document"
              : status === "Manual Review Required"
                ? "Possible tampering near the photo"
                : ran
                  ? "None found"
                  : "—",
          ],
          ["Checks run", ran ? "Layout, text, fonts, number format, dates, photo and security features" : "—"],
          ["Confidence", confidence(0.93 + random() * 0.05)],
          ["Method", "Live camera capture, automated analysis"],
          ["Processing time", time(1.8 + random() * 2)],
          ["Model", "doc-auth v3.2 (Octify)"],
        ],
      };
    case "liveness":
      return {
        ...base,
        summary: ran ? "Live person in front of the camera." : "Waiting for the customer.",
        rows: [
          ["Method", "Active: blink and turn head"],
          ["Confidence", confidence(0.95 + random() * 0.04)],
          ["Risk indicators", ran ? "No screen, mask or replay found" : "—"],
          ["Processing time", time(0.9 + random())],
          ["Model", "liveness v2.1 (Octify)"],
        ],
      };
    case "face": {
      const outcome = faceOutcome(status) ?? (ran ? "Match" : "—");
      const score = { Match: 0.92, "No Match": 0.41, Uncertain: 0.74 }[outcome];
      return {
        ...base,
        title: "Face matching",
        summary: ran ? `${outcome}: selfie compared with the document photo.` : "Waiting for the customer.",
        outcome,
        rows: [
          ["Outcome", outcome],
          ["Similarity score", score ? (score + random() * 0.04).toFixed(2) : "—"],
          ["Company threshold", "0.80"],
          ["Processing time", time(0.6 + random())],
          ["Model", "face-match v4 (Octify)"],
        ],
        note: "The similarity score is the model's comparison result, not a guaranteed probability.",
      };
    }
    case "email":
      return {
        ...base,
        summary: ran ? "Customer entered the code sent to this address." : "Waiting for the customer.",
        rows: [
          ["Email", customer.email],
          ["Method", "One-time code"],
          ["Verified at", ran ? "During the session" : "—"],
          ["Risk indicators", ran ? "Not disposable, domain older than 1 year" : "—"],
        ],
        note: "Confirms the customer controls this address, not who they are.",
      };
    case "phone":
      return {
        ...base,
        summary: ran ? "Customer entered the code sent by SMS." : "Waiting for the customer.",
        rows: [
          ["Phone", customer.phone],
          ["Country code", getCountry(record.country)?.dial ?? "—"],
          ["Method", "SMS one-time code"],
          ["Verified at", ran ? "During the session" : "—"],
          ["Risk indicators", ran ? "Mobile number, not virtual" : "—"],
        ],
        note: "Confirms the customer controls this number, not who they are.",
      };
    case "device":
      return {
        ...base,
        title: "Device and network",
        summary:
          status === "Warning"
            ? "VPN detected. A VPN alone isn't a reason to reject."
            : ran
              ? "No device or network risk found."
              : "Waiting for the customer.",
        groups: [
          {
            title: "Confirmed observations",
            items: ran ? ["IP 103.48.197.22", "Mobile browser, Android 14", "Real camera used"] : [],
          },
          { title: "Estimated", items: ran ? [`Location: ${customer.city}`] : [] },
          { title: "Possible suspicious activity", items: status === "Warning" ? ["VPN or proxy in use"] : [] },
          {
            title: "Not available",
            items: ran ? ["Carrier name (not shared by browser)"] : ["Customer hasn't started"],
          },
        ],
      };
    case "questionnaire":
      return {
        ...base,
        title: "Questionnaire",
        summary: ran ? "All required questions answered." : "Waiting for the customer.",
        answers: ran ? QUESTIONNAIRE : [],
      };
    case "age":
      return {
        ...base,
        title: "Age estimation",
        summary: ran ? "Estimate is consistent with the date of birth." : "Waiting for the customer.",
        rows: [
          ["Estimated age", ran ? "27 – 33 (estimate)" : "—"],
          ["Age on document", ran ? `${customer.age} years` : "—"],
          ["Minimum age", "18"],
        ],
        note: "Age estimation is an extra check. The documented age stays the official age.",
      };
    case "address":
      return {
        ...base,
        title: "Proof of address",
        summary:
          status === "Manual Review Required"
            ? "Name on the bill doesn't fully match the identity document."
            : ran
              ? "Address matches the application."
              : "Waiting for the customer.",
        rows: [
          ["Document", ran ? "Electricity bill" : "—"],
          ["Extracted address", ran ? customer.address : "—"],
          ["Document date", ran ? "02 Dec 2026 (within 3 months)" : "—"],
          ["Name match", status === "Manual Review Required" ? "Partial match" : ran ? "Match" : "—"],
          ["Address match", ran ? "Match" : "—"],
          ["Anomalies", ran ? "None found" : "—"],
        ],
        note: "A partial or uncertain result isn't confirmed residency.",
      };
    case "video":
      return {
        ...base,
        title: "Video KYC",
        summary: ran ? "Agent confirmed the customer on a video call." : "Slot not booked yet.",
        rows: [
          ["Agent", ran ? "Human agent" : "—"],
          ["Call length", ran ? "6 min 12 s" : "—"],
          ["Recording", "Off (not required by the workflow)"],
        ],
      };
    default:
      return { ...base, summary: "", rows: [] };
  }
}

function buildTimeline(record, checks) {
  const creator = record.createdBy
    ? DEMO_TEAM.find((member) => member.id === record.createdBy)?.name
    : "API (server key)";
  const events = [
    {
      at: record.createdAt,
      title: "Session created",
      actor: creator,
      note: `Workflow version ${record.workflowVersion}`,
    },
  ];
  if (record.followUpOf)
    events.push({
      at: record.createdAt,
      title: "Video KYC follow-up",
      actor: "Customer",
      note: `Booked after the automated rejection of ${record.followUpOf}. That result and its reason are unchanged.`,
    });
  if (record.previousSessionId)
    events.push({
      at: record.createdAt,
      title: "Re-verification",
      actor: creator,
      note: `Previous session ${record.previousSessionId}`,
    });
  if (record.status === "pending") return events;
  events.push({ at: at(record, 1), title: "Link opened", actor: "Customer", note: "Mobile browser" });
  events.push({ at: at(record, 1.5), title: "Verification started", actor: "Customer", note: "Consent given" });
  checks.forEach((check, index) => {
    if (["Passed", "Failed", "Warning", "Manual Review Required"].includes(check.status))
      events.push({
        at: at(record, 2 + index),
        title: `${check.title} completed`,
        actor: "Customer",
        note: check.status,
      });
  });
  if (record.status === "resubmission" || record.status === "rejected")
    events.push({
      at: at(record, 2.5),
      title: "Retry",
      actor: "Customer",
      note: "Document photo taken again (attempt 2 of 3)",
    });
  if (["processing", "approved", "rejected", "review", "resubmission"].includes(record.status)) {
    events.push({ at: at(record, 2 + checks.length), title: "Submitted", actor: "Customer", note: "" });
    events.push({
      at: at(record, 2.2 + checks.length),
      title: "Status changed to Processing",
      actor: "System",
      note: "",
    });
  }
  const end = record.decidedAt ?? at(record, 3 + checks.length);
  if (record.decidedFrom === "review")
    events.push({
      at: at(record, 3 + checks.length),
      title: "Status changed to Manual Review Required",
      actor: "System",
      note: "",
    });
  const label = {
    approved: "Status changed to Approved",
    rejected: "Status changed to Rejected",
    review: "Status changed to Manual Review Required",
    resubmission: "Resubmission requested",
    expired: "Session expired",
    abandoned: "Marked as abandoned",
    cancelled: "Session cancelled",
  }[record.status];
  if (label) {
    const actor =
      record.status === "cancelled"
        ? (DEMO_TEAM.find((member) => member.id === record.cancelledBy)?.name ?? DEMO_USER.name)
        : record.reviewedBy
          ? DEMO_TEAM.find((member) => member.id === record.reviewedBy)?.name
          : "System";
    events.push({
      at: record.cancelledAt ?? end,
      title: label,
      actor,
      note:
        record.status === "cancelled"
          ? `Reason: ${record.cancelReason ?? "Customer asked to stop"}`
          : record.status === "abandoned"
            ? "No activity for 24 hours"
            : record.decisionNote
              ? record.decisionNote
              : record.status === "resubmission"
                ? "Document photo was too blurry"
                : "",
    });
  }
  return events;
}

const REVIEW_REASONS = {
  face: "Face match uncertain",
  document: "Document authenticity unclear",
  address: "Name on proof of address doesn't match",
};

function buildRisk(record, checks, random) {
  const factors = [];
  const failed = checks.find((check) => check.status === "Failed");
  if (failed) factors.push(`${failed.title}: ${failed.summary}`);
  if (checks.some((check) => check.key === "device" && check.status === "Warning")) factors.push("VPN or proxy in use");
  checks
    .filter((check) => check.status === "Manual Review Required")
    .forEach((check) => factors.push(REVIEW_REASONS[check.key] ?? `${check.title} needs a person to decide`));
  if (!factors.length && record.risk === "Low") factors.push("All checks passed with high confidence");
  if (record.risk === "Unknown") factors.push("Not enough information yet");
  return {
    level: record.risk,
    factors,
    score:
      record.risk === "Unknown"
        ? null
        : { Low: 8, Medium: 42, High: 72 }[record.risk] +
          Math.floor(random() * ({ Low: 28, Medium: 26, High: 26 }[record.risk] ?? 0)),
    rules:
      record.risk === "Unknown"
        ? []
        : ["FR-103 v3 Document number used before", "FR-108 v1 VPN on a new customer"].slice(
            0,
            factors.length > 1 ? 2 : 1,
          ),
    confidence: record.risk === "Unknown" ? "—" : `${Math.round(80 + random() * 15)}%`,
  };
}

export function buildDetail(record) {
  const workflow = workflowOf(record.workflow);
  const random = seeded(`${record.id}-detail`);
  const age = 24 + Math.floor(random() * 20);
  const first = record.customerName.split(" ")[0].toLowerCase();
  const customer = {
    name: record.customerName,
    dateOfBirth: `${String(1 + Math.floor(random() * 27)).padStart(2, "0")}/0${1 + Math.floor(random() * 9)}/${2026 - age}`,
    age,
    gender: random() < 0.5 ? "Female" : "Male",
    email: `${first}.${record.ref.slice(-3)}@mail.example`,
    phone: `${getCountry(record.country)?.dial} 9${Math.floor(10000000 + random() * 89999999)}`,
    address: STREETS[record.country],
    city: STREETS[record.country].split(", ").slice(-1)[0],
  };
  // A reviewer's decision changes the session status, not the original check results.
  const checked = record.decidedFrom ? { ...record, status: record.decidedFrom } : record;
  const statuses = checkStatuses(checked, workflow.steps);
  const checks = workflow.steps.map((step, index) => {
    const check = buildCheck(step, statuses[index], record, customer, random);
    if (check.status !== "Error") return check;
    return {
      ...check,
      error: "provider",
      summary: "The phone network didn't answer in time. Not counted as passed.",
    };
  });
  const docRan = checks[0] && !["Not Started", "In Progress"].includes(checks[0].status);
  const ocr = docRan
    ? {
        overall: `${Math.round(92 + random() * 6)}%`,
        fields: [
          { label: "Full name", value: customer.name.toUpperCase(), confidence: 98 },
          { label: "Date of birth", value: customer.dateOfBirth, confidence: 96 },
          { label: "Gender", value: customer.gender, confidence: 99 },
          { label: "Document number", value: `XXXX-${Math.floor(1000 + random() * 8999)}`, confidence: 94 },
          {
            label: "Address",
            value: customer.address,
            confidence: 81,
            corrected: record.status === "review" ? null : record.reviewedBy ? customer.address.replace(",", "") : null,
          },
          { label: "Issue date", value: "15/08/2021", confidence: 92 },
          { label: "Expiry date", value: checks[0].rows[2][1].replace("Valid until ", ""), confidence: 93 },
        ],
      }
    : null;
  const government =
    ["aadhaar", "pan"].includes(record.documentType) && docRan
      ? {
          status: checks[0].status === "Failed" ? "Not checked" : "Matched",
          matched: ["Name", "Date of birth"],
          mismatched: record.status === "review" ? ["Address"] : [],
          reference: `GOV-${record.id.slice(4).toUpperCase()}`,
          method: "Authorised government source (API)",
          at: at(record, 3),
        }
      : null;
  if (ocr && record.corrections?.length)
    ocr.fields = ocr.fields.map((field) => {
      const fix = record.corrections.findLast((item) => item.field === field.label);
      return fix ? { ...field, corrected: fix.value, correction: fix } : field;
    });
  // Review history (PR-211): demo entries, then what reviewers did in this browser (record.reviewLog).
  const nameOf = (id) => DEMO_TEAM.find((member) => member.id === id)?.name;
  const log = record.reviewLog ?? [];
  const reviews = [];
  if (record.assignedTo)
    reviews.push({
      at: new Date(Math.min(new Date(at(record, 12)).getTime(), NOW - MINUTE)).toISOString(),
      reviewer: nameOf(record.assignedTo),
      decision: "Assigned",
      from: "review",
      to: "review",
      note: "Added to their review queue.",
    });
  if (record.escalation && !log.some((entry) => entry.decision === "Escalated"))
    reviews.push({
      at: record.escalation.at,
      reviewer: nameOf(record.escalation.by),
      decision: "Escalated",
      from: "review",
      to: "review",
      note: `To ${nameOf(record.escalation.to)}: ${record.escalation.note}`,
    });
  if (record.reviewedBy && !log.some((entry) => entry.from !== entry.to))
    reviews.push({
      at: record.decidedAt ?? at(record, 40),
      reviewer: nameOf(record.reviewedBy),
      decision:
        { approved: "Approved", rejected: "Rejected", resubmission: "Resubmission requested" }[record.status] ??
        "Decided",
      from: "review",
      to: record.status,
      note:
        record.decisionNote ??
        (record.status === "approved"
          ? "Address on document is older; confirmed with proof of address."
          : "Face does not match the document photo."),
    });
  reviews.push(...log);
  reviews.sort((first, second) => new Date(first.at) - new Date(second.at));
  const chargeable = !["pending", "cancelled"].includes(record.status) || record.progress.done > 0;
  const billingItems = workflow.steps.map((step, index) => ({
    label: SERVICES[step].label,
    amount: ["Passed", "Failed", "Warning", "Manual Review Required"].includes(statuses[index])
      ? SERVICES[step].price
      : 0,
  }));
  const billing = {
    environment: record.environment,
    items: billingItems,
    total: record.environment === "sandbox" ? 0 : billingItems.reduce((sum, item) => sum + item.amount, 0),
    note:
      record.environment === "sandbox"
        ? "Sandbox sessions are free."
        : chargeable
          ? "Charged from the prepaid wallet when each check finished."
          : "Nothing charged.",
  };
  const risk = buildRisk(checked, checks, random);
  const finalDecision = FINAL_STATUSES.includes(record.status) || record.status === "review";
  return {
    workflow,
    customer,
    checks,
    ocr,
    government,
    risk,
    reviews,
    billing,
    timeline: buildTimeline(record, checks),
    final: finalDecision
      ? {
          reasons:
            record.status === "approved"
              ? ["All required checks passed"]
              : record.status === "rejected"
                ? risk.factors
                : record.status === "review"
                  ? risk.factors.filter((factor) => factor !== "VPN or proxy in use")
                  : [`Session ${record.status}`],
          ruleVersion: `Workflow rules v${workflow.version} · Fraud rules (${risk.rules.length || "none"} matched) · Risk levels v3`,
        }
      : null,
  };
}
