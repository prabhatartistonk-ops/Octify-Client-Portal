import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_VIDEO_SETTINGS } from "../data/videoDemo";
import { syncAcrossTabs } from "../../../lib/crossTabSync";

// Video KYC settings changed in this browser during the UI phase (PR-453, PR-456).
export const useVideoStore = create(
  persist(
    (set) => ({
      settings: DEFAULT_VIDEO_SETTINGS,
      saveSettings: (settings) => set({ settings }),
      resetDemo: () => set({ settings: DEFAULT_VIDEO_SETTINGS }),
    }),
    { name: "octify-video-kyc", version: 1 },
  ),
);

export const useVideoSettings = () => useVideoStore((state) => state.settings);

syncAcrossTabs(useVideoStore);
