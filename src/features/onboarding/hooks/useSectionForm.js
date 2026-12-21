import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAsyncAction } from "../../../hooks/useAsyncAction";
import { onboardingMockService } from "../data/onboardingMockService";
import { useOnboardingStore } from "../stores/useOnboardingStore";
import { focusFirstError, hasErrors } from "../utils/onboardingRules";

/*
  Shared form logic for one application section (company, business or agreements).
  Draft saves skip validation; "Save and continue" validates, saves and moves to the next step.
*/
export function useSectionForm(section, validate, nextPath) {
  const navigate = useNavigate();
  const stored = useOnboardingStore((state) => state[section]);
  const saveSection = useOnboardingStore((state) => state.saveSection);
  const [values, setValues] = useState(stored);
  const [errors, setErrors] = useState({});
  const [checked, setChecked] = useState(false);
  const [notice, setNotice] = useState("");
  const save = useAsyncAction(onboardingMockService.saveSection);

  function update(changes) {
    const next = { ...values, ...changes };
    setValues(next);
    if (checked) setErrors(validate(next));
    setNotice("");
  }

  async function persist() {
    const result = await save.run(section, values);
    if (result.ok) saveSection(section, values, result.data.savedAt);
    return result.ok;
  }

  async function saveDraft() {
    if (await persist()) setNotice("Draft saved. You can come back and finish it later.");
  }

  async function saveAndContinue(event) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setChecked(true);
    if (hasErrors(found)) {
      setNotice("");
      focusFirstError(found);
      return;
    }
    if (await persist()) navigate(nextPath);
  }

  return { values, update, errors, notice, saving: save.loading, saveError: save.error, saveDraft, saveAndContinue };
}
