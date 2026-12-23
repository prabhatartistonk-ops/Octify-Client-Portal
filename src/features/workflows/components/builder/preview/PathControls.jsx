import { Select } from "../../../../../components/ui/Select";
import { marketName } from "../../../data/markets";
import { Section } from "../parts";

// Who to preview: country, risk result and answers to branching questions.
export function PathControls({ countries, country, risk, answers, branching, onChange }) {
  return (
    <Section
      title="Customer path"
      description="Pick who to preview. Conditional steps show only when their rule matches."
    >
      <div className="flex flex-col gap-4">
        <Select
          label="Country"
          name="previewCountry"
          options={countries.map((code) => ({ value: code, label: marketName(code) }))}
          value={country}
          onChange={(value) => onChange({ country: value })}
          placeholder="No countries accepted yet"
        />
        <Select
          label="Risk result"
          name="previewRisk"
          options={["Low", "Medium", "High"].map((value) => ({ value, label: value }))}
          value={risk}
          onChange={(value) => onChange({ risk: value })}
        />
        {branching.map((question) => (
          <Select
            key={question.id}
            label={question.title || "Untitled question"}
            name={`preview-${question.id}`}
            placeholder="No answer"
            options={(question.type === "yesno" ? ["Yes", "No"] : question.options)
              .filter(Boolean)
              .map((option) => ({ value: option, label: option }))}
            value={answers[question.id] ?? ""}
            onChange={(value) => onChange({ answers: { ...answers, [question.id]: value } })}
          />
        ))}
      </div>
    </Section>
  );
}
