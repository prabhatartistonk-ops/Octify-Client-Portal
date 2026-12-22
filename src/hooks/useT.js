import { useCallback } from "react";
import { translate } from "../lib/i18n";
import { useDisplayStore } from "../stores/useDisplayStore";

// t("English text") in the person's portal language, falling back to English (PRD 62.4).
export function useT() {
  const language = useDisplayStore((state) => state.language);
  return useCallback((text) => translate(text, language), [language]);
}
