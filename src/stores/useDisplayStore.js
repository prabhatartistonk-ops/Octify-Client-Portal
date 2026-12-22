import { create } from "zustand";
import { persist } from "zustand/middleware";
import { syncAcrossTabs } from "../lib/crossTabSync";

// Regional formats chosen by the signed-in person (PRD 62). Kept in this browser in the UI phase.
export const useDisplayStore = create(
  persist(
    (set) => ({
      language: "en",
      dateFormat: "dmy",
      numberFormat: "en-US",
      currencyDisplay: "symbol",
      setDisplay: (patch) => set(patch),
    }),
    { name: "octify-display", version: 1 },
  ),
);

syncAcrossTabs(useDisplayStore);
