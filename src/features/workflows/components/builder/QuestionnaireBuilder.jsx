import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { AnimatedCollapse } from "../../../../components/motion/Animated";
import { Alert } from "../../../../components/ui/Alert";
import { Button } from "../../../../components/ui/Button";
import { Input } from "../../../../components/ui/Input";
import { Select } from "../../../../components/ui/Select";
import { cn } from "../../../../lib/utils";
import { OPTION_TYPES, QUESTION_TYPES } from "../../data/workflowsConfig";
import { NumberField, Switch } from "./parts";

const newQuestion = () => ({
  id: `q_${Math.random().toString(36).slice(2, 7)}`,
  title: "",
  description: "",
  type: "short",
  placeholder: "",
  required: true,
  options: [],
  validation: {},
  showIf: null,
  translations: {},
});

const FORMATS = [
  { value: "", label: "Any text" },
  { value: "email", label: "Email address" },
  { value: "phone", label: "Phone number" },
  { value: "digits", label: "Numbers only" },
];

/*
  Questionnaire builder (PR-154 to PR-160): every question type, its validation, order,
  conditional visibility and translations for the languages the workflow offers.
*/
export function QuestionnaireBuilder({ questions, languages, onChange, disabled }) {
  const [openId, setOpenId] = useState(questions[0]?.id ?? null);
  const update = (id, patch) => onChange(questions.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  const move = (index, by) => {
    const list = [...questions];
    const [item] = list.splice(index, 1);
    list.splice(index + by, 0, item);
    onChange(list);
  };
  const extraLanguages = languages.filter((language) => language !== "English");

  return (
    <div className="flex flex-col gap-3">
      <Alert tone="warning">
        Don't ask for information the law or Octify's policies don't allow, like health, religion or full card numbers.
        Answers are stored with the session and shown only to permitted roles.
      </Alert>
      {questions.length === 0 && <p className="text-sm text-muted">No questions yet.</p>}
      <ol className="flex flex-col gap-2">
        {questions.map((question, index) => {
          const open = openId === question.id;
          const parents = questions.slice(0, index).filter((item) => [...OPTION_TYPES, "yesno"].includes(item.type));
          const parent = questions.find((item) => item.id === question.showIf?.question);
          return (
            <li key={question.id} className="rounded-xl border border-line">
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : question.id)}
                  aria-expanded={open}
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-ink-soft">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">
                      {question.title || "Untitled question"}
                    </span>
                    <span className="block text-xs text-muted">
                      {QUESTION_TYPES[question.type]} · {question.required ? "Required" : "Optional"}
                      {parent && ` · shown if "${parent.title}" is ${question.showIf.equals}`}
                    </span>
                  </span>
                  <ChevronDown
                    className={cn("size-4 shrink-0 text-muted transition-transform", open && "rotate-180")}
                  />
                </button>
                {!disabled && (
                  <>
                    <button
                      type="button"
                      aria-label="Move question up"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                    >
                      <ArrowUp className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move question down"
                      disabled={index === questions.length - 1}
                      onClick={() => move(index, 1)}
                      className="grid size-7 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink disabled:opacity-30"
                    >
                      <ArrowDown className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete question"
                      onClick={() =>
                        onChange(
                          questions
                            .filter((item) => item.id !== question.id)
                            .map((item) => (item.showIf?.question === question.id ? { ...item, showIf: null } : item)),
                        )
                      }
                      className="grid size-7 place-items-center rounded-full text-muted hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </>
                )}
              </div>
              <AnimatePresence initial={false}>
                {open && (
                  <AnimatedCollapse className="flex flex-col gap-4 border-t border-line px-3 py-4">
                    <fieldset disabled={disabled} className="flex flex-col gap-4">
                      <Input
                        label="Question"
                        name={`${question.id}-title`}
                        value={question.title}
                        onChange={(event) => update(question.id, { title: event.target.value })}
                        maxLength={160}
                        required
                      />
                      <Input
                        label="Description"
                        name={`${question.id}-description`}
                        value={question.description}
                        onChange={(event) => update(question.id, { description: event.target.value })}
                        hint="Optional help shown under the question."
                      />
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                          label="Answer type"
                          name={`${question.id}-type`}
                          options={Object.entries(QUESTION_TYPES).map(([value, label]) => ({ value, label }))}
                          value={question.type}
                          onChange={(type) =>
                            update(question.id, {
                              type,
                              options: OPTION_TYPES.includes(type)
                                ? question.options.length
                                  ? question.options
                                  : ["", ""]
                                : [],
                              validation: {},
                            })
                          }
                        />
                        <Input
                          label="Placeholder"
                          name={`${question.id}-placeholder`}
                          value={question.placeholder}
                          onChange={(event) => update(question.id, { placeholder: event.target.value })}
                          disabled={["yesno", "declaration", "checkboxes", "choice"].includes(question.type)}
                        />
                      </div>
                      <Switch
                        label="Required"
                        hint="The customer can't continue without answering."
                        checked={question.required}
                        onChange={(required) => update(question.id, { required })}
                        disabled={disabled || question.type === "declaration"}
                      />

                      {OPTION_TYPES.includes(question.type) && (
                        <div>
                          <p className="text-sm font-medium text-ink">Answer options</p>
                          <ul className="mt-2 flex flex-col gap-2">
                            {question.options.map((option, optionIndex) => (
                              <li key={optionIndex} className="flex items-center gap-2">
                                <input
                                  aria-label={`Option ${optionIndex + 1}`}
                                  value={option}
                                  onChange={(event) =>
                                    update(question.id, {
                                      options: question.options.map((item, i) =>
                                        i === optionIndex ? event.target.value : item,
                                      ),
                                    })
                                  }
                                  className="h-10 flex-1 rounded-xl border border-line-strong bg-(--field-bg) px-3 text-sm text-ink focus:outline-none focus-visible:outline-2 focus-visible:outline-brand-fg"
                                />
                                <button
                                  type="button"
                                  aria-label={`Remove option ${optionIndex + 1}`}
                                  onClick={() =>
                                    update(question.id, {
                                      options: question.options.filter((_, i) => i !== optionIndex),
                                    })
                                  }
                                  className="grid size-8 place-items-center rounded-full text-muted hover:bg-surface-muted hover:text-ink"
                                >
                                  <Trash2 className="size-3.5" />
                                </button>
                              </li>
                            ))}
                          </ul>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="mt-2"
                            onClick={() => update(question.id, { options: [...question.options, ""] })}
                          >
                            <Plus className="size-4" aria-hidden="true" />
                            Add option
                          </Button>
                        </div>
                      )}

                      <Validation
                        question={question}
                        onChange={(validation) => update(question.id, { validation })}
                        disabled={disabled}
                      />

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Select
                          label="Show this question"
                          name={`${question.id}-showIf`}
                          options={[
                            { value: "", label: "Always" },
                            ...parents.map((item) => ({
                              value: item.id,
                              label: `If "${item.title || "Untitled"}" is…`,
                            })),
                          ]}
                          value={question.showIf?.question ?? ""}
                          onChange={(value) =>
                            update(question.id, { showIf: value ? { question: value, equals: "" } : null })
                          }
                          hint={parents.length ? undefined : "Only earlier questions with fixed answers can be used."}
                        />
                        {question.showIf && (
                          <Select
                            label="Answer"
                            name={`${question.id}-equals`}
                            placeholder="Choose an answer"
                            options={(parent?.type === "yesno" ? ["Yes", "No"] : (parent?.options ?? []))
                              .filter(Boolean)
                              .map((option) => ({ value: option, label: option }))}
                            value={question.showIf.equals}
                            onChange={(equals) => update(question.id, { showIf: { ...question.showIf, equals } })}
                          />
                        )}
                      </div>

                      {extraLanguages.length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-ink">Translations</p>
                          <p className="text-xs text-muted">For the languages chosen in the consent step.</p>
                          <div className="mt-2 grid gap-3 sm:grid-cols-2">
                            {extraLanguages.map((language) => (
                              <Input
                                key={language}
                                label={language}
                                name={`${question.id}-${language}`}
                                value={question.translations?.[language] ?? ""}
                                onChange={(event) =>
                                  update(question.id, {
                                    translations: { ...question.translations, [language]: event.target.value },
                                  })
                                }
                              />
                            ))}
                          </div>
                        </div>
                      )}
                    </fieldset>
                  </AnimatedCollapse>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
      {!disabled && (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => {
            const question = newQuestion();
            onChange([...questions, question]);
            setOpenId(question.id);
          }}
        >
          <Plus className="size-4" aria-hidden="true" />
          Add question
        </Button>
      )}
    </div>
  );
}

// Validation that fits the answer type (PR-158).
function Validation({ question, onChange, disabled }) {
  const value = question.validation ?? {};
  const set = (key) => (next) => onChange({ ...value, [key]: next ?? undefined });
  if (["short", "long"].includes(question.type))
    return (
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          label="Shortest"
          unit="characters"
          min={0}
          value={value.minLength}
          onChange={set("minLength")}
          disabled={disabled}
        />
        <NumberField
          label="Longest"
          unit="characters"
          min={1}
          value={value.maxLength}
          onChange={set("maxLength")}
          disabled={disabled}
        />
        {question.type === "short" && (
          <Select
            label="Format"
            name={`${question.id}-format`}
            options={FORMATS}
            value={value.format ?? ""}
            onChange={(format) => onChange({ ...value, format: format || undefined })}
          />
        )}
      </div>
    );
  if (question.type === "number")
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField label="Lowest number" value={value.min} onChange={set("min")} disabled={disabled} />
        <NumberField label="Highest number" value={value.max} onChange={set("max")} disabled={disabled} />
      </div>
    );
  if (question.type === "date")
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Earliest date"
          type="date"
          name={`${question.id}-from`}
          value={value.from ?? ""}
          onChange={(event) => onChange({ ...value, from: event.target.value || undefined })}
        />
        <Input
          label="Latest date"
          type="date"
          name={`${question.id}-to`}
          value={value.to ?? ""}
          onChange={(event) => onChange({ ...value, to: event.target.value || undefined })}
        />
      </div>
    );
  if (question.type === "checkboxes")
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField
          label="Pick at least"
          min={0}
          value={value.minSelected}
          onChange={set("minSelected")}
          disabled={disabled}
        />
        <NumberField
          label="Pick at most"
          min={1}
          value={value.maxSelected}
          onChange={set("maxSelected")}
          disabled={disabled}
        />
      </div>
    );
  return null;
}
