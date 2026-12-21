/*
  Demo values for the UI phase. No API is connected; the mock service
  (authMockService.js) uses these to show every state of each screen.
  Remove this file when the real auth service is connected.
*/
import { DEMO_COMPANY, DEMO_DOMAIN, DEMO_TEAM, DEMO_WORKSPACES } from "../../../lib/demoData";
import { AUTH_CONFIG } from "./authConfig";

export const DEMO = {
  code: "123456",
  recoveryCode: "OCTF-7Q2M-K9XD",
  wrongPassword: "WrongPassword1!",
  disabledEmail: "disabled@demo.octify",
  lockedEmail: "locked@demo.octify",
  ssoDomain: DEMO_DOMAIN,
  resetTokens: { valid: "demo", expired: "expired", used: "used" },
  inviteTokens: { valid: "demo", expired: "expired" },
};

export const DEMO_INVITATION = {
  company: DEMO_COMPANY.name,
  invitedBy: DEMO_TEAM.find((member) => member.role === "Manager").name,
  email: `new.reviewer@${DEMO_DOMAIN}`,
  role: "Reviewer",
  workspaces: DEMO_WORKSPACES.slice(0, 2).map((workspace) => workspace.name),
  expiresAt: "2026-12-26T10:00:00Z",
};

// Shown in the demo hints panel during development only.
export const DEMO_HINTS = {
  login: [
    `Any email and password opens the 2FA step. Use code ${DEMO.code}.`,
    `Password "${DEMO.wrongPassword}" shows the wrong-details error (${AUTH_CONFIG.maxLoginAttempts} tries lock the form).`,
    `${DEMO.disabledEmail} shows a disabled account, ${DEMO.lockedEmail} a locked one.`,
  ],
  code: [`Use code ${DEMO.code}. Any other code shows the wrong-code error.`],
  twoFactor: [`Authenticator or email code: ${DEMO.code}. Recovery code: ${DEMO.recoveryCode}.`],
  sso: [`Emails at @${DEMO.ssoDomain} have SSO. Other domains show the "not set up" state.`],
  reset: [
    `/reset-password?token=${DEMO.resetTokens.valid} works, token=${DEMO.resetTokens.expired} or ${DEMO.resetTokens.used} show those states.`,
  ],
  invite: [`/invite/${DEMO.inviteTokens.valid} is a valid invite, /invite/${DEMO.inviteTokens.expired} is expired.`],
};
