import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/*
  Auth state for the UI phase (no API yet).
  - user: the signed-in user, or null.
  - verification: email and phone waiting for verification after sign-up.
  - twoFactor: the email waiting for its second sign-in step.
  Kept in sessionStorage so it ends with the browser tab. Passwords and codes are never stored.
*/
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      verification: null,
      twoFactor: null,

      startVerification: ({ email, phone }) => set({ verification: { email, phone, emailVerified: false } }),
      markEmailVerified: () =>
        set((state) => (state.verification ? { verification: { ...state.verification, emailVerified: true } } : state)),

      startTwoFactor: ({ email, methods }) => set({ twoFactor: { email, methods } }),

      completeSignIn: (user) => set({ user, verification: null, twoFactor: null }),
      signOut: () => set({ user: null, verification: null, twoFactor: null }),

      // UI preview only: view the portal as another PR-036 role.
      setRole: (role) => set((state) => (state.user ? { user: { ...state.user, role } } : state)),
    }),
    { name: "octify-auth", version: 2, storage: createJSONStorage(() => sessionStorage) },
  ),
);
