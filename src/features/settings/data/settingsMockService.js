// Mock account service for the UI phase. Same async shape as the future API service.
import { AUTH_ERRORS, AuthError } from "../../auth/utils/authErrors";
import { DEMO } from "../../auth/data/authDemo";

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms));

export const settingsMockService = {
  async saveProfile(profile) {
    await wait();
    return profile;
  },

  async changePassword({ currentPassword }) {
    await wait();
    if (currentPassword === DEMO.wrongPassword) throw new AuthError(AUTH_ERRORS.INVALID_CREDENTIALS);
    return { updated: true };
  },

  // A single-use reset link to the signed-in email (PR-015).
  async sendResetLink() {
    await wait(600);
    return { sent: true };
  },

  async sendTwoFactorEmailCode() {
    await wait(400);
    return { sent: true };
  },

  async confirmTwoFactor(code) {
    await wait();
    if (code !== DEMO.code) throw new AuthError(AUTH_ERRORS.INVALID_CODE);
    return { enabled: true };
  },

  async signOutSession(sessionId) {
    await wait(500);
    return { sessionId };
  },

  async signOutOtherSessions() {
    await wait();
    return { done: true };
  },
};
