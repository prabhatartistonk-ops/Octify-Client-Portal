import { create } from "zustand";
import { persist } from "zustand/middleware";

// First visit follows the device setting; after that the user's choice is kept.
function getSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Fades the old colours into the new ones where the browser supports it; otherwise switches at once.
function crossFade(update) {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (document.startViewTransition && !reduce) document.startViewTransition(update);
  else update();
}

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: getSystemTheme(),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => {
          const theme = state.theme === "light" ? "dark" : "light";
          crossFade(() => {
            document.documentElement.dataset.theme = theme;
          });
          return { theme };
        }),
    }),
    { name: "octify-theme", version: 1 },
  ),
);
