// Error codes the auth screens understand. The real API will return the same codes.
export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
  ACCOUNT_DISABLED: "ACCOUNT_DISABLED",
  ACCOUNT_LOCKED: "ACCOUNT_LOCKED",
  TOO_MANY_ATTEMPTS: "TOO_MANY_ATTEMPTS",
  INVALID_CODE: "INVALID_CODE",
  INVALID_RECOVERY_CODE: "INVALID_RECOVERY_CODE",
  CODE_EXPIRED: "CODE_EXPIRED",
  PROVIDER_CANCELLED: "PROVIDER_CANCELLED",
  PROVIDER_FAILED: "PROVIDER_FAILED",
  PASSKEY_UNSUPPORTED: "PASSKEY_UNSUPPORTED",
  LINK_EXPIRED: "LINK_EXPIRED",
  LINK_USED: "LINK_USED",
  LINK_INVALID: "LINK_INVALID",
  INVITE_EXPIRED: "INVITE_EXPIRED",
  INVITE_INVALID: "INVITE_INVALID",
  UNKNOWN: "UNKNOWN",
};

export class AuthError extends Error {
  constructor(code) {
    super(code);
    this.name = "AuthError";
    this.code = code;
  }
}

// Plain-language messages. They never say whether an account exists (PR-014).
const MESSAGES = {
  [AUTH_ERRORS.INVALID_CREDENTIALS]: "Email or password is incorrect.",
  [AUTH_ERRORS.ACCOUNT_DISABLED]: "This account is disabled. Ask your company admin to enable it.",
  [AUTH_ERRORS.ACCOUNT_LOCKED]:
    "This account is temporarily locked after too many attempts. Try again later or reset your password.",
  [AUTH_ERRORS.TOO_MANY_ATTEMPTS]: "Too many attempts. Please wait a few minutes before trying again.",
  [AUTH_ERRORS.INVALID_CODE]: "That code isn't right. Check it and try again.",
  [AUTH_ERRORS.INVALID_RECOVERY_CODE]: "That recovery code isn't right or has already been used.",
  [AUTH_ERRORS.CODE_EXPIRED]: "This code has expired. Request a new one.",
  [AUTH_ERRORS.PROVIDER_CANCELLED]: "Sign-in was cancelled. Try again or choose another way to sign in.",
  [AUTH_ERRORS.PROVIDER_FAILED]:
    "We couldn't sign you in with that account. Use the account your company invited, or sign in with your email.",
  [AUTH_ERRORS.PASSKEY_UNSUPPORTED]: "This browser doesn't support passkeys. Choose another way to sign in.",
  [AUTH_ERRORS.LINK_EXPIRED]: "This link has expired.",
  [AUTH_ERRORS.LINK_USED]: "This link has already been used.",
  [AUTH_ERRORS.LINK_INVALID]: "This link isn't valid.",
  [AUTH_ERRORS.INVITE_EXPIRED]: "This invitation has expired.",
  [AUTH_ERRORS.INVITE_INVALID]: "This invitation isn't valid or was cancelled.",
  [AUTH_ERRORS.UNKNOWN]: "Something went wrong. Please try again.",
};

export function getAuthErrorCode(error) {
  return error instanceof AuthError ? error.code : AUTH_ERRORS.UNKNOWN;
}

export function getMessageForCode(code) {
  return MESSAGES[code] ?? MESSAGES[AUTH_ERRORS.UNKNOWN];
}

export function getAuthErrorMessage(error) {
  return getMessageForCode(getAuthErrorCode(error));
}
