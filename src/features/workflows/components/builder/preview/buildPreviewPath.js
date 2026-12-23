import { documentOf } from "../../../data/markets";
import { STEP_LIBRARY } from "../../../data/workflowsConfig";
import { CAPTURE_STEPS, MINUTES } from "./previewContent";

/*
  The screens one customer would see, in order, for the chosen country, risk result and answers.
  Conditional steps appear only when a rule adds them; fixed platform screens sit around the steps (PR-071 to PR-080).
*/
export function buildPreviewPath(config, screens, { country, risk, answers }) {
  const questions = config.steps.find((entry) => entry.key === "questionnaire")?.settings.questions ?? [];
  const added = new Set(
    config.conditions
      .filter((rule) => rule.action === "addStep")
      .filter(
        (rule) =>
          (rule.field === "country" && rule.value === country) ||
          (rule.field === "risk" && rule.value === risk) ||
          (rule.field === "answer" && answers[rule.value?.question] === rule.value?.equals),
      )
      .map((rule) => rule.target),
  );
  const path = config.steps.filter((entry) => entry.mode !== "Conditional" || added.has(entry.key));

  const list = [
    { id: "welcome", label: "Welcome" },
    ...path.flatMap((entry) => {
      const items = [];
      if (entry.key === "document") {
        if (config.countries.length > 1) items.push({ id: "country", label: "Choose country" });
        items.push({ id: "documentChoice", label: "Choose document" });
      }
      if (
        CAPTURE_STEPS.includes(entry.key) &&
        !path.slice(0, path.indexOf(entry)).some((item) => CAPTURE_STEPS.includes(item.key))
      )
        items.push({ id: "camera", label: "Camera permission" });
      if (entry.key !== "ocr") items.push({ id: entry.key, label: STEP_LIBRARY[entry.key].label, entry });
      if (entry.key === "ocr" && screens.infoReview) items.push({ id: "review", label: "Check your details" });
      return items;
    }),
    { id: "end", label: "Completion" },
  ];

  return {
    list,
    steps: path.filter((entry) => entry.key !== "ocr"),
    questions,
    visibleQuestions: questions.filter(
      (question) => !question.showIf || answers[question.showIf.question] === question.showIf.equals,
    ),
    documents: (config.documents[country] ?? []).map((id) => documentOf(country, id)?.label).filter(Boolean),
    minutes: Math.max(1, Math.round(path.reduce((sum, entry) => sum + (MINUTES[entry.key] ?? 0), 0))),
  };
}
