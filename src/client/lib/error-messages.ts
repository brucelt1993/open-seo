import { FREE_MAX_AUDIT_PAGES } from "@/shared/audit-limits";
import { isErrorCode, type ErrorCode } from "@/shared/error-codes";
import { tSync, type TranslationKey } from "@/client/i18n";
import {
  isEveryAppClientAuthMode,
  isHostedClientAuthMode,
} from "@/lib/auth-mode";

/**
 * Copy for an error we did not expect. Hosted users cannot read our logs, so
 * they get support; a self-hoster runs the server and can.
 */
export function getUnexpectedErrorMessage(): string {
  return tSync(
    isHostedClientAuthMode()
      ? "errors.unexpected.hosted"
      : "errors.unexpected.selfhost",
  );
}

function getStandardErrorCodeMessage(code: ErrorCode): string {
  switch (code) {
    case "UNAUTHENTICATED":
      return tSync("errors.code.unauthenticated");
    case "AUTH_CONFIG_MISSING":
      return tSync(
        isEveryAppClientAuthMode()
          ? "errors.code.authConfigEveryApp"
          : "errors.code.authConfigAccess",
      );
    case "PAYMENT_REQUIRED":
      return tSync("errors.code.paymentRequired");
    case "INSUFFICIENT_CREDITS":
      return tSync("errors.code.insufficientCredits");
    case "PAYMENT_METHOD_REQUIRED":
      return tSync("errors.code.paymentMethodRequired");
    case "PAYMENT_ACTION_REQUIRED":
      return tSync("errors.code.paymentActionRequired");
    case "AUDIT_RENDERING_UNAVAILABLE":
      return tSync(
        isEveryAppClientAuthMode()
          ? "errors.code.auditRenderingEveryApp"
          : "errors.code.auditRenderingSelfhost",
      );
    case "FORBIDDEN":
      return tSync("errors.code.forbidden");
    case "NOT_FOUND":
      return tSync("errors.code.notFound");
    case "AUDIT_CAPACITY_REACHED":
      return tSync("errors.code.auditCapacityReached");
    case "AUDIT_PAGE_LIMIT_EXCEEDED":
      return tSync("errors.code.auditPageLimit", {
        count: FREE_MAX_AUDIT_PAGES,
      });
    case "AUDIT_ALREADY_RUNNING":
      return tSync("errors.code.auditAlreadyRunning");
    case "VALIDATION_ERROR":
      return tSync("errors.code.validation");
    case "UNKNOWN_LOCATION":
      return tSync("errors.code.unknownLocation");
    case "CRAWL_TARGET_BLOCKED":
      return tSync("errors.code.crawlTargetBlocked");
    case "BACKLINKS_BILLING_ISSUE":
    case "AI_SEARCH_BILLING_ISSUE":
      return tSync("errors.code.dataProviderBilling");
    case "AI_VISIBILITY_ERROR":
      return tSync("errors.code.aiVisibility");
    case "DATAFORSEO_AUTH_FAILED":
      return tSync(
        isEveryAppClientAuthMode()
          ? "errors.code.dataforseoAuthEveryApp"
          : "errors.code.dataforseoAuthDirect",
      );
    case "RATE_LIMITED":
      return tSync("errors.code.rateLimited");
    case "UPSTREAM_UNAVAILABLE":
      return tSync("errors.code.upstreamUnavailable");
    case "SUBREQUEST_LIMIT":
      return tSync("errors.code.subrequestLimit");
    case "CONFLICT":
      return tSync("errors.code.conflict");
    case "INTERNAL_ERROR":
      return getUnexpectedErrorMessage();
  }
}

export function getStandardErrorMessage(
  error: unknown,
  fallback: string = getUnexpectedErrorMessage(),
): string {
  if (!(error instanceof Error)) return fallback;
  if (isErrorCode(error.message)) {
    return getStandardErrorCodeMessage(error.message);
  }
  if (error.message) return error.message;
  return fallback;
}

export function getErrorCode(error: unknown): ErrorCode | null {
  if (!(error instanceof Error)) return null;
  return isErrorCode(error.message) ? error.message : null;
}

const AUTH_ERROR_KEYS = {
  INVALID_EMAIL_OR_PASSWORD: "errors.auth.invalidEmailOrPassword",
  USER_ALREADY_EXISTS: "errors.auth.userAlreadyExists",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "errors.auth.userAlreadyExists",
  INVALID_TOKEN: "errors.auth.invalidToken",
  TOKEN_EXPIRED: "errors.auth.tokenExpired",
  EMAIL_NOT_VERIFIED: "errors.auth.emailNotVerified",
  EMAIL_ALREADY_VERIFIED: "errors.auth.emailAlreadyVerified",
  EMAIL_MISMATCH: "errors.auth.emailMismatch",
  INVALID_EMAIL: "errors.auth.invalidEmail",
  INVALID_PASSWORD: "errors.auth.invalidPassword",
  PASSWORD_TOO_SHORT: "errors.auth.passwordTooShort",
  PASSWORD_TOO_LONG: "errors.auth.passwordTooLong",
  USER_NOT_FOUND: "errors.auth.userNotFound",
  FAILED_TO_CREATE_USER: "errors.auth.failedToCreateUser",
  FAILED_TO_CREATE_SESSION: "errors.auth.failedToCreateSession",
  FAILED_TO_UPDATE_USER: "errors.auth.failedToUpdateUser",
  SESSION_EXPIRED: "errors.auth.sessionExpired",
  SESSION_NOT_FRESH: "errors.auth.sessionNotFresh",
  CREDENTIAL_ACCOUNT_NOT_FOUND: "errors.auth.credentialAccountNotFound",
  SOCIAL_ACCOUNT_ALREADY_LINKED: "errors.auth.accountAlreadyLinked",
  LINKED_ACCOUNT_ALREADY_EXISTS: "errors.auth.accountAlreadyLinked",
  TOO_MANY_REQUESTS: "errors.auth.rateLimited",
  RATE_LIMITED: "errors.auth.rateLimited",
  RATE_LIMIT_EXCEEDED: "errors.auth.rateLimited",
  ORGANIZATION_ALREADY_EXISTS: "errors.auth.organizationAlreadyExists",
  ORGANIZATION_SLUG_ALREADY_TAKEN: "errors.auth.organizationSlugTaken",
  ORGANIZATION_NOT_FOUND: "errors.auth.organizationNotFound",
  USER_IS_NOT_A_MEMBER_OF_THE_ORGANIZATION: "errors.auth.notOrganizationMember",
  USER_NOT_MEMBER_OF_ORGANIZATION: "errors.auth.notOrganizationMember",
  YOU_ARE_NOT_A_MEMBER_OF_THIS_ORGANIZATION:
    "errors.auth.notOrganizationMember",
  USER_IS_ALREADY_A_MEMBER_OF_THIS_ORGANIZATION:
    "errors.auth.alreadyOrganizationMember",
  USER_IS_ALREADY_INVITED_TO_THIS_ORGANIZATION: "errors.auth.alreadyInvited",
  INVITATION_NOT_FOUND: "errors.auth.invitationNotFound",
  INVITATION_EXPIRED: "errors.auth.invitationExpired",
  YOU_ARE_NOT_THE_RECIPIENT_OF_THE_INVITATION:
    "errors.auth.notInvitationRecipient",
  EMAIL_VERIFICATION_REQUIRED_BEFORE_ACCEPTING_OR_REJECTING_INVITATION:
    "errors.auth.invitationEmailVerificationRequired",
  EMAIL_VERIFICATION_REQUIRED_FOR_INVITATION:
    "errors.auth.invitationEmailVerificationRequired",
  YOU_ARE_NOT_ALLOWED_TO_INVITE_USERS_TO_THIS_ORGANIZATION:
    "errors.auth.notAllowedToInvite",
  YOU_ARE_NOT_ALLOWED_TO_DELETE_THIS_MEMBER:
    "errors.auth.notAllowedToRemoveMember",
  YOU_ARE_NOT_ALLOWED_TO_REMOVE_MEMBER: "errors.auth.notAllowedToRemoveMember",
  YOU_ARE_NOT_ALLOWED_TO_CANCEL_THIS_INVITATION:
    "errors.auth.notAllowedToCancelInvitation",
  YOU_ARE_NOT_ALLOWED_TO_UPDATE_THIS_ORGANIZATION:
    "errors.auth.notAllowedToUpdateOrganization",
  YOU_ARE_NOT_ALLOWED_TO_DELETE_THIS_ORGANIZATION:
    "errors.auth.notAllowedToDeleteOrganization",
  YOU_CANNOT_LEAVE_THE_ORGANIZATION_AS_THE_ONLY_OWNER:
    "errors.auth.cannotLeaveWithoutOwner",
  YOU_CANNOT_LEAVE_THE_ORGANIZATION_WITHOUT_AN_OWNER:
    "errors.auth.cannotLeaveWithoutOwner",
  MEMBER_NOT_FOUND: "errors.auth.memberNotFound",
  INVITATION_LIMIT_REACHED: "errors.auth.invitationLimitReached",
  ORGANIZATION_MEMBERSHIP_LIMIT_REACHED: "errors.auth.membershipLimitReached",
  INVALID_API_KEY: "errors.auth.invalidApiKey",
  KEY_NOT_FOUND: "errors.auth.apiKeyNotFound",
  KEY_DISABLED: "errors.auth.apiKeyDisabled",
  KEY_EXPIRED: "errors.auth.apiKeyExpired",
  NAME_REQUIRED: "errors.auth.apiKeyNameRequired",
  INVALID_NAME_LENGTH: "errors.auth.apiKeyNameInvalidLength",
  FAILED_TO_UPDATE_API_KEY: "errors.auth.failedToUpdateApiKey",
  INSUFFICIENT_API_KEY_PERMISSIONS: "errors.auth.insufficientApiKeyPermissions",
} as const satisfies Record<string, TranslationKey>;

type AuthErrorCode = keyof typeof AUTH_ERROR_KEYS;

function isAuthErrorCode(code: string): code is AuthErrorCode {
  return Object.hasOwn(AUTH_ERROR_KEYS, code);
}

export function getAuthErrorMessage(
  error: { code?: string | null; message?: string | null } | null | undefined,
  fallback: string,
): string {
  if (!error) return fallback;
  const code = error.code?.trim();
  if (code && isAuthErrorCode(code)) {
    return tSync(AUTH_ERROR_KEYS[code]);
  }
  const message = error.message?.trim();
  return message || fallback;
}
