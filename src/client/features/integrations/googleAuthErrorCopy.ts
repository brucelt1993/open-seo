import { tSync } from "@/client/i18n";
import { ACCOUNT_DELETION_SCHEDULED_ERROR } from "@/shared/account-deletion";
import { CHATGPT_EMAIL_NOT_VERIFIED_CODE } from "@/shared/chatgpt-sign-in";
import { SIGN_UP_EMAIL_REFUSED_CODE } from "@/shared/sign-up-email";

/**
 * Plain-language copy for OAuth failures, shared by the connect-surface
 * inline alert (GoogleLinkErrorAlert) and the /auth-error fallback page.
 * `code` is the `error` query param on the redirect: the provider's own error
 * code (access_denied), or one set by googleOAuth.ts / Better Auth.
 *
 * `providerLabel` ("Search Console" / "Google Analytics") is set when the
 * failure came from a connect flow; without it the copy reads as a sign-in
 * failure. The error page can't tell a Google sign-in from a ChatGPT one, so
 * that copy names neither.
 */
export function googleAuthErrorCopy(
  code: string,
  providerLabel?: string,
): { title: string; description: string } {
  const what = providerLabel
    ? tSync("integrations.authError.whatProvider", { provider: providerLabel })
    : tSync("integrations.authError.whatSignIn");
  const provider = providerLabel
    ? tSync("integrations.authError.providerGoogle")
    : tSync("integrations.authError.providerSignIn");

  switch (code) {
    case ACCOUNT_DELETION_SCHEDULED_ERROR:
      return {
        title: tSync("integrations.authError.accountDeletion.title"),
        description: tSync(
          "integrations.authError.accountDeletion.description",
        ),
      };
    // Sign-in with Google or ChatGPT reached an existing account it may not
    // be attached to: the provider hasn't verified the email, or the account
    // never confirmed its own.
    case "account_not_linked":
      return {
        title: tSync("integrations.authError.accountNotLinked.title"),
        description: tSync(
          "integrations.authError.accountNotLinked.description",
        ),
      };
    case CHATGPT_EMAIL_NOT_VERIFIED_CODE:
      return {
        title: tSync("integrations.authError.chatgptEmailNotVerified.title"),
        description: tSync(
          "integrations.authError.chatgptEmailNotVerified.description",
        ),
      };
    case SIGN_UP_EMAIL_REFUSED_CODE:
      return {
        title: tSync("integrations.authError.signUpEmailRefused.title"),
        description: tSync(
          "integrations.authError.signUpEmailRefused.description",
        ),
      };
    case "state_mismatch":
      return {
        title: tSync("integrations.authError.stateMismatch.title", { what }),
        description: tSync("integrations.authError.stateMismatch.description"),
      };
    case "access_denied":
      return {
        title: tSync("integrations.authError.accessDenied.title", { what }),
        description: tSync("integrations.authError.accessDenied.description"),
      };
    case "scope_not_granted":
      return {
        title: tSync("integrations.authError.scopeNotGranted.title", { what }),
        description: tSync(
          "integrations.authError.scopeNotGranted.description",
          {
            target:
              providerLabel ?? tSync("integrations.authError.providerGoogle"),
          },
        ),
      };
    case "connection_save_failed":
      return {
        title: tSync("integrations.authError.connectionSaveFailed.title", {
          what,
        }),
        description: tSync(
          "integrations.authError.connectionSaveFailed.description",
        ),
      };
    default:
      return {
        title: tSync("integrations.authError.default.title", { what }),
        description: tSync("integrations.authError.default.description", {
          provider,
        }),
      };
  }
}
