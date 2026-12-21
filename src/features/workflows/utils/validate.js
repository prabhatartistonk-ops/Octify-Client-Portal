import {
  CONDITION_FIELDS,
  DECISION_SIGNALS,
  DEPENDENCY_TEXT,
  OPTION_TYPES,
  RETRIES,
  SESSION_LIMITS,
  STEP_LIBRARY,
  THRESHOLDS,
  CODE_LIMITS,
  DEFAULT_SCREENS,
  SENSITIVE_URL_KEYS,
  STEP_LIMITS,
} from "../data/workflowsConfig";
import { documentOf, isDocumentAvailable, marketName, marketOf } from "../data/markets";
import { defaultSettings } from "../data/workflowsDemo";

const OUTCOME_STRICTNESS = { approve: 0, none: 0, review: 1, resubmission: 1, reject: 2 };

/*
  Everything checked before a workflow can be published (PR-057), with the screen to fix it on.
  level "error" blocks publishing; "warning" is shown but doesn't block.
*/
export function validateWorkflow(workflow, config) {
  const issues = [];
  const add = (level, tab, message, step = null) => issues.push({ level, tab, message, step });
  const keys = config.steps.map((entry) => entry.key);
  const position = (key) => keys.indexOf(key);

  // Required information
  if (!workflow.name?.trim()) add("error", "details", "Give the workflow a name.");
  if (!workflow.description?.trim())
    add("error", "details", "Add a short description so your team knows what it's for.");
  if (!workflow.workspaceId) add("error", "details", "Choose a workspace.");

  // Steps, service availability and dependencies (PR-047, PR-048)
  if (keys[0] !== "consent") add("error", "steps", "Customer consent must be the first step.", "consent");
  if (keys.length <= 1) add("error", "steps", "Add at least one verification step after consent.");
  if (workflow.type === "kyc" && !keys.includes("document") && !keys.includes("video"))
    add("error", "steps", "Add Identity document or Video KYC so the customer's identity is checked.");
  config.steps.forEach((entry, index) => {
    const info = STEP_LIBRARY[entry.key];
    if (!info.types.includes(workflow.type))
      add(
        "error",
        "steps",
        `${info.label} isn't available in ${workflow.type === "kyb" ? "business" : "customer"} workflows.`,
        entry.key,
      );
    const missing = (info.requires ?? []).some((key) => position(key) === -1 || position(key) > index);
    const missingAny = info.anyOf && !info.anyOf.some((key) => position(key) !== -1 && position(key) < index);
    if (missing || missingAny) add("error", "steps", DEPENDENCY_TEXT[entry.key], entry.key);
    if (info.countries && !config.countries.some((code) => info.countries.includes(code)))
      add(
        "error",
        "steps",
        `${info.label} is only available for ${info.countries.map((code) => marketName(code)).join(", ")}. Accept one of these countries or remove the step.`,
        entry.key,
      );
    if (entry.key === "consent" && !entry.settings.notice)
      add("error", "steps", "Choose the privacy notice customers accept.", "consent");
    if (entry.key === "consent" && !entry.settings.languages?.length)
      add("error", "steps", "Choose at least one language for the consent notice.", "consent");
    if (
      entry.mode === "Conditional" &&
      !config.conditions.some((rule) => rule.action === "addStep" && rule.target === entry.key)
    )
      add(
        "error",
        "steps",
        `${info.label} is conditional but no rule adds it. Add a rule on the Rules tab or make it mandatory.`,
        entry.key,
      );
    if (entry.key === "questionnaire")
      questionnaireIssues(entry.settings.questions ?? [], (level, tab, message) =>
        add(level, tab, message, "questionnaire"),
      );
    if (entry.key === "video" && entry.settings.agents === "none")
      add("error", "steps", "Video KYC needs an AI agent, your agents or both.", "video");
    stepSettingIssues(entry, keys, (message) => add("error", "steps", message, entry.key));
  });

  // Customer screens (PR-071 to PR-081, PR-288, PR-290)
  const screens = screensOf(config);
  if (!screens.welcome.purpose.trim())
    add("error", "preview", "Tell customers why they're being verified on the welcome screen.");
  ["success", "failure"].forEach((key) => {
    const problem = redirectProblem(screens.redirects[key]);
    if (problem)
      add("error", "preview", `${key === "success" ? "Redirect after success" : "Redirect otherwise"}: ${problem}`);
  });

  // Countries and documents (PR-051, PR-087)
  if (!config.countries.length) add("error", "countries", "Accept at least one country.");
  config.countries.forEach((code) => {
    const name = marketName(code);
    if (!marketOf(code)?.available) add("error", "countries", `${name} isn't available to your account.`);
    const documents = config.documents[code] ?? [];
    if (!documents.length) add("error", "countries", `Choose at least one accepted document for ${name}.`);
    documents
      .filter((id) => !isDocumentAvailable(code, id))
      .forEach((id) =>
        add("error", "countries", `${documentOf(code, id)?.label ?? id} (${name}) isn't available to your account.`),
      );
  });

  // Conditional logic (PR-050): only valid targets, no endless paths
  config.conditions.forEach((rule, index) => {
    const label = `Rule ${index + 1}`;
    if (!rule.field || rule.value === "" || rule.value == null) add("error", "rules", `${label}: finish the IF part.`);
    if (!rule.action) add("error", "rules", `${label}: choose what happens.`);
    if (rule.field === "country" && !config.countries.includes(rule.value))
      add("error", "rules", `${label}: ${marketName(rule.value)} isn't an accepted country.`);
    if (rule.field === "uncertain" && !keys.includes(rule.value))
      add(
        "error",
        "rules",
        `${label}: it checks ${STEP_LIBRARY[rule.value]?.label ?? "a step"}, which isn't in the workflow.`,
      );
    if (rule.action === "addStep") {
      if (!rule.target) add("error", "rules", `${label}: choose the step to add.`);
      else if (!keys.includes(rule.target))
        add(
          "error",
          "rules",
          `${label}: add ${STEP_LIBRARY[rule.target].label} to the steps as a conditional step first.`,
        );
      if (rule.field === "uncertain" && rule.value === rule.target)
        add(
          "error",
          "rules",
          `${label}: a step can't add itself again when it's uncertain. That path would never end.`,
        );
    }
    if (rule.field === "answer" && !findQuestion(config, rule.value?.question))
      add("error", "rules", `${label}: the question it depends on was removed.`);
  });

  // Thresholds (PR-052): never below the platform minimum
  Object.entries(THRESHOLDS).forEach(([key, info]) => {
    const value = config.thresholds[key];
    if (value < info.min)
      add("error", "rules", `${info.label} can't be lower than the platform minimum of ${info.min}${info.unit}.`);
    if (value > info.max) add("error", "rules", `${info.label} can't be higher than ${info.max}${info.unit}.`);
  });

  // Decision rules (PR-053): platform rules win, contradictions are explained
  DECISION_SIGNALS.forEach((signal) => {
    const outcome = config.decisions[signal.id];
    if (signal.forbid?.includes(outcome)) add("error", "rules", `"${signal.label}" can't lead to automatic approval.`);
    if (signal.step && !keys.includes(signal.step) && outcome !== "none" && signal.id !== "allPassed")
      add(
        "warning",
        "rules",
        `"${signal.label}" has no effect: ${STEP_LIBRARY[signal.step].label} isn't in the workflow.`,
      );
  });
  const { riskHigh, riskMedium, faceBelow, faceUncertain } = config.decisions;
  if (OUTCOME_STRICTNESS[riskHigh] < OUTCOME_STRICTNESS[riskMedium])
    add("error", "rules", "High risk is treated more leniently than Medium risk. Make High at least as strict.");
  if (OUTCOME_STRICTNESS[faceBelow] < OUTCOME_STRICTNESS[faceUncertain])
    add("error", "rules", "A face below the threshold is treated more leniently than an uncertain face.");
  if (config.decisions.allPassed !== "approve" && config.decisions.allPassed !== "review")
    add("error", "rules", "Choose what happens when every mandatory check passes.");

  // Retries and session (PR-054, PR-064)
  Object.entries(RETRIES).forEach(([key, info]) => {
    const value = config.retries[key];
    if (!(value >= 1)) add("error", "retries", `${info.label}: allow at least 1 attempt.`);
    if (value > info.max) add("error", "retries", `${info.label}: the platform allows at most ${info.max} retries.`);
  });
  Object.entries(SESSION_LIMITS).forEach(([key, info]) => {
    const value = config.session[key];
    if (!(value >= info.min) || value > info.max)
      add("error", "retries", `${info.label} must be between ${info.min} and ${info.max} ${info.unit}.`);
  });

  return issues;
}

function findQuestion(config, id) {
  const steps = config.steps.find((entry) => entry.key === "questionnaire");
  return steps?.settings.questions?.find((question) => question.id === id);
}

function questionnaireIssues(questions, add) {
  if (!questions.length) add("error", "steps", "The questionnaire has no questions yet.");
  questions.forEach((question, index) => {
    const label = `Question ${index + 1}`;
    if (!question.title.trim()) add("error", "steps", `${label} needs a title.`);
    if (OPTION_TYPES.includes(question.type) && question.options.filter((option) => option.trim()).length < 2)
      add("error", "steps", `${label} needs at least two answer options.`);
    if (question.showIf) {
      const parent = questions.find((item) => item.id === question.showIf.question);
      const parentIndex = questions.indexOf(parent);
      if (!parent || parentIndex >= index)
        add("error", "steps", `${label} depends on a question that doesn't come before it.`);
    }
    const { min, max, minLength, maxLength } = question.validation ?? {};
    if (min != null && max != null && min > max)
      add("error", "steps", `${label}: the lowest number is above the highest.`);
    if (minLength != null && maxLength != null && minLength > maxLength)
      add("error", "steps", `${label}: the shortest length is above the longest.`);
  });
}

// Fields a condition can check, for the rule builder.
export function conditionValues(field, config) {
  const source = CONDITION_FIELDS[field]?.values;
  if (Array.isArray(source)) return source.map((value) => ({ value, label: value }));
  if (source === "countries") return config.countries.map((code) => ({ value: code, label: marketName(code) }));
  if (source === "documents")
    return config.countries.flatMap((code) =>
      (config.documents[code] ?? []).map((id) => ({
        value: id,
        label: `${documentOf(code, id)?.label} (${marketName(code)})`,
      })),
    );
  if (source === "steps")
    return config.steps
      .filter((entry) => ["document", "face", "liveness", "address", "ocr", "age"].includes(entry.key))
      .map((entry) => ({ value: entry.key, label: STEP_LIBRARY[entry.key].label }));
  return [];
}

// Screen settings with defaults filled in, also for workflows saved before screens existed.
export function screensOf(config) {
  const saved = config.screens ?? {};
  return {
    ...DEFAULT_SCREENS,
    ...saved,
    welcome: { ...DEFAULT_SCREENS.welcome, ...saved.welcome },
    completion: { ...DEFAULT_SCREENS.completion, ...saved.completion },
    redirects: { ...DEFAULT_SCREENS.redirects, ...saved.redirects },
  };
}

// A redirect must be a plain https address with no personal data in it (PR-081, PR-290). Empty is allowed.
export function redirectProblem(value) {
  if (!value?.trim()) return null;
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return "enter a full address, starting with https://";
  }
  if (url.protocol !== "https:") return "use an https:// address.";
  if (url.username || url.password) return "remove the sign-in details from the address.";
  const sensitive = [...url.searchParams.keys()].find((key) =>
    SENSITIVE_URL_KEYS.some((word) => key.toLowerCase().includes(word)),
  );
  if (sensitive) return `remove "${sensitive}". Personal data can't be sent in a redirect address.`;
  return null;
}

// Values a step's own settings must stay within (section 8).
function stepSettingIssues(entry, keys, add) {
  const settings = { ...defaultSettings(entry.key), ...entry.settings };
  const outside = (value, { min, max }) => value == null || value < min || value > max;
  switch (entry.key) {
    case "ocr":
      if (!settings.required.length) add("OCR needs at least one required field.");
      break;
    case "liveness":
      if (settings.method === "Active" && !settings.actions.length) add("Choose at least one liveness action.");
      break;
    case "face":
      if (settings.reference === "government" && !keys.includes("government"))
        add(
          "Face matching uses the government photo, so add the Government database step or compare with the document.",
        );
      break;
    case "email":
    case "phone":
      Object.entries(CODE_LIMITS).forEach(([key, limit]) => {
        if (outside(settings[key], limit))
          add(
            `${entry.key === "email" ? "Email" : "Phone"}: ${limit.label.toLowerCase()} must be between ${limit.min} and ${limit.max} ${limit.unit}.`,
          );
      });
      break;
    case "government":
      if (!settings.matchFields.length) add("Choose at least one detail to match with the government source.");
      break;
    case "age":
      Object.entries(STEP_LIMITS.age).forEach(([key, limit]) => {
        if (outside(settings[key], limit)) add(`Age estimation: enter a value between ${limit.min} and ${limit.max}.`);
      });
      break;
    case "address":
      if (!settings.documents.length) add("Choose at least one accepted proof of address.");
      if (!settings.capture && !settings.upload) add("Let customers send proof of address by camera, upload or both.");
      if (outside(settings.maxAgeMonths, STEP_LIMITS.address.maxAgeMonths))
        add(
          `The proof of address must be issued within ${STEP_LIMITS.address.maxAgeMonths.min} to ${STEP_LIMITS.address.maxAgeMonths.max} months.`,
        );
      break;
    default:
  }
}
