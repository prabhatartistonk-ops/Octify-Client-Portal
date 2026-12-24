import { create } from "zustand";
import { persist } from "zustand/middleware";
import { applyAccent, DEFAULT_ACCENT } from "../lib/accent";
import { syncAcrossTabs } from "../lib/crossTabSync";

// First visit follows the device setting; after that the user's choice is kept.
function getSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
 
function crossFade(update) {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !reduce) document.startViewTransition(update);
  else update();
} 

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: getSystemTheme(),
      accent: DEFAULT_ACCENT,
      customColor: "#3b6fd8",
      setTheme: (theme) =>
        set((state) => {
          if (state.theme !== theme)
            crossFade(() => {
              document.documentElement.dataset.theme = theme;
            });
          return { theme };
        }),
      toggleTheme: () =>
        set((state) => {
          const theme = state.theme === "light" ? "dark" : "light";
          crossFade(() => {
            document.documentElement.dataset.theme = theme;
          });
          return { theme };
        }),
      setAccent: (accent) => set({ accent }),
      setCustomColor: (customColor) => set({ accent: "custom", customColor }),
    }),
    {
      name: "octify-theme",
      version: 2,
      migrate: (state) => ({ accent: DEFAULT_ACCENT, customColor: "#3b6fd8", ...state }),
    },
  ),
);

syncAcrossTabs(useThemeStore);

// Applied before the first render, and again on every change, so there is no flash of the default colour.
applyAccent(useThemeStore.getState().accent, useThemeStore.getState().customColor);
useThemeStore.subscribe((state, previous) => {
  if (state.accent !== previous.accent || state.customColor !== previous.customColor)
    applyAccent(state.accent, state.customColor);
});
