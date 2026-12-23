import { QuestionnaireBuilder } from "../QuestionnaireBuilder";

export function QuestionnaireFields({ settings, set, languages, readOnly }) {
  return (
    <QuestionnaireBuilder
      questions={settings.questions}
      languages={languages}
      onChange={(questions) => set({ questions })}
      disabled={readOnly}
    />
  );
}
