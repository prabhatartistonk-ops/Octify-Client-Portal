/*
  Mock auth service for the UI phase. Same async shape the real service will
  have, so pages only swap the import later (src/services/auth.service.js).
  No network calls are made here.
*/
import { DEMO_USER } from "../../../lib/demoData";
import { AUTH_ERRORS, AuthError } from "../utils/authErrors";
import { DEMO, DEMO_INVITATION } from "./authDemo";

const DELAY_MS = 700;
const wait = (ms = DELAY_MS) => new Promise((resolve) => setTimeout(resolve, ms));
const normalise = (email) => email.trim().toLowerCase();

function checkCode(code) {
  if (code !== DEMO.code) throw new AuthError(AUTH_ERRORS.INVALID_CODE);
}

export const authMockService = {
  // Duplicate emails get the same response, so the form never reveals existing accounts (PR-011).
  async register({ email, phone }) {
    await wait();
    return { email: normalise(email), phone };
  },

  async verifyEmailCode(code) {
    await wait();
    checkCode(code);
    return { verified: true };
  },

  async verifyPhoneCode(code) {
    await wait();
    checkCode(code);
    return { verified: true };
  },

  async resendCode() {
    await wait(400);
    return { sent: true };
  },

  async signIn({ email, password }) {
    await wait();
    const address = normalise(email);
    if (address === DEMO.disabledEmail) throw new AuthError(AUTH_ERRORS.ACCOUNT_DISABLED);
    if (address === DEMO.lockedEmail) throw new AuthError(AUTH_ERRORS.ACCOUNT_LOCKED);
    if (password === DEMO.wrongPassword) throw new AuthError(AUTH_ERRORS.INVALID_CREDENTIALS);
    return { requiresTwoFactor: true, email: address, methods: ["authenticator", "email"] };
  },

  async verifyTwoFactor({ code, useRecoveryCode }) {
    await wait();
    if (useRecoveryCode) {
      if (code.trim().toUpperCase() !== DEMO.recoveryCode) throw new AuthError(AUTH_ERRORS.INVALID_RECOVERY_CODE);
    } else {
      checkCode(code);
    }
    return { user: { ...DEMO_USER } };
  },

  // Google, Microsoft, GitHub and Apple: the account is checked by the provider, then 2FA runs as usual.
  async signInWithProvider() {
    await wait(900);
    return { requiresTwoFactor: true, email: DEMO_USER.email, methods: ["authenticator", "email"] };
  },

  // A passkey is already two factors (device + fingerprint, face or PIN), so no 2FA step follows.
  async signInWithPasskey() {
    if (typeof window.PublicKeyCredential === "undefined") throw new AuthError(AUTH_ERRORS.PASSKEY_UNSUPPORTED);
    await wait(900);
    return { user: { ...DEMO_USER } };
  },

  // Same response whether or not the email exists (PR-014).
  async requestPasswordReset() {
    await wait();
    return { sent: true };
  },

  async checkResetToken(token) {
    await wait(400);
    if (token === DEMO.resetTokens.expired) throw new AuthError(AUTH_ERRORS.LINK_EXPIRED);
    if (token === DEMO.resetTokens.used) throw new AuthError(AUTH_ERRORS.LINK_USED);
    if (token !== DEMO.resetTokens.valid) throw new AuthError(AUTH_ERRORS.LINK_INVALID);
    return { valid: true };
  },

  async resetPassword() {
    await wait();
    return { updated: true };
  },

  async getInvitation(token) {
    await wait(400);
    if (token === DEMO.inviteTokens.expired) throw new AuthError(AUTH_ERRORS.INVITE_EXPIRED);
    if (token !== DEMO.inviteTokens.valid) throw new AuthError(AUTH_ERRORS.INVITE_INVALID);
    return { ...DEMO_INVITATION };
  },

  async acceptInvitation({ name }) {
    await wait();
    return { user: { ...DEMO_USER, name, email: DEMO_INVITATION.email, role: DEMO_INVITATION.role } };
  },
};
