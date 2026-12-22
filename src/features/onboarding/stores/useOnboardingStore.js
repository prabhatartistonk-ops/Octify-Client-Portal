import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useWorkspaceStore } from "../../../stores/useWorkspaceStore";
import { PRODUCTION_STATUS } from "../data/onboardingConfig";
import {
  DEMO_AGREEMENTS_FILLED,
  DEMO_BUSINESS_FILLED,
  DEMO_COMPANY_INFO,
  DEMO_CONDITIONS,
  DEMO_HISTORY,
  DEMO_REJECTION,
  DEMO_REQUESTS,
  DEMO_SUSPENSION,
  EMPTY_AGREEMENTS,
  EMPTY_BUSINESS,
} from "../data/onboardingDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

const INITIAL_STATE = {
  status: "Sandbox Active",
  company: DEMO_COMPANY_INFO,
  business: EMPTY_BUSINESS,
  agreements: EMPTY_AGREEMENTS,
  savedAt: {},
  submittedAt: null,
  reference: null,
  requests: [],
  conditions: [],
  reason: "",
  history: DEMO_HISTORY,
};

const entry = (actor, title, note = "") => ({
  id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  at: new Date().toISOString(),
  actor,
  title,
  note,
});

// Production is never selectable unless the company is Production Active (PR-027).
function lockProduction(status) {
  if (status !== PRODUCTION_STATUS) useWorkspaceStore.getState().setEnvironment("sandbox");
}

// Status and application data for the company's own onboarding (PR-021 to PR-028). UI phase only.
export const useOnboardingStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      saveSection: (section, values, savedAt) =>
        set((state) => ({
          [section]: values,
          savedAt: { ...state.savedAt, [section]: savedAt },
          status: state.status === "Sandbox Active" ? "Business Information Required" : state.status,
          history:
            state.status === "Sandbox Active"
              ? [...state.history, entry("You", "Started the Production application")]
              : state.history,
        })),

      submit: ({ submittedAt, reference }) =>
        set((state) => {
          const resubmit = state.status === "Additional Information Required";
          return {
            status: "Under Review",
            submittedAt,
            reference,
            requests: [],
            history: [
              ...state.history,
              entry(
                "You",
                resubmit ? "Sent the requested information" : "Requested production access",
                `Reference ${reference}`,
              ),
            ],
          };
        }),

      // DEV preview: jump to any status with matching demo data.
      previewStatus: (status) => {
        const filled = ["Under Review", "Additional Information Required", "Approved", "Rejected", PRODUCTION_STATUS];
        const current = get();
        set({
          status,
          business: filled.includes(status) ? DEMO_BUSINESS_FILLED : current.business,
          agreements: filled.includes(status) ? DEMO_AGREEMENTS_FILLED : current.agreements,
          submittedAt: filled.includes(status) ? (current.submittedAt ?? new Date().toISOString()) : null,
          reference: filled.includes(status) ? (current.reference ?? "ONB-204817") : null,
          requests: status === "Additional Information Required" ? DEMO_REQUESTS : [],
          conditions: ["Approved", PRODUCTION_STATUS].includes(status) ? DEMO_CONDITIONS : [],
          reason: status === "Rejected" ? DEMO_REJECTION : status === "Suspended" ? DEMO_SUSPENSION : "",
          history: [...current.history, entry("Octify", `Status changed to ${status}`, "Demo preview")],
        });
        lockProduction(status);
      },

      resetDemo: () => {
        set(INITIAL_STATE);
        lockProduction(INITIAL_STATE.status);
      },
    }),
    { name: "octify-onboarding", version: 1 },
  ),
);

export const useOnboardingStatus = () => useOnboardingStore((state) => state.status);

syncAcrossTabs(useOnboardingStore);
