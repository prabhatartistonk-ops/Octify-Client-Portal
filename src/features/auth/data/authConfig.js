/*
  Auth limits used by the screens.
  The final values are a pending product decision (PRD 73, Security); these are
  safe placeholders. Change them here only.
*/
export const AUTH_CONFIG = {
  passwordMinLength: 12,
  codeLength: 6,
  codeExpirySeconds: 10 * 60,
  resendCooldownSeconds: 30,
  maxResends: 3,
  maxCodeAttempts: 5,
  maxLoginAttempts: 5,
  idleTimeoutSeconds: 15 * 60,
  idleWarningSeconds: 60,
};
