import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/client/components/ui/button";
import { Spinner } from "@/client/components/ui/spinner";
import {
  AuthPageCard,
  AuthPageShell,
  authRedirectSearchSchema,
} from "@/client/features/auth/AuthPage";
import { useI18n } from "@/client/i18n";
import { getAuthErrorMessage } from "@/client/lib/error-messages";
import { captureClientEvent } from "@/client/lib/posthog";
import { authClient, useSession } from "@/lib/auth-client";
import {
  isEmailVerificationBypassed,
  isHostedClientAuthMode,
} from "@/lib/auth-mode";
import { getSignInSearch, normalizeAuthRedirect } from "@/lib/auth-redirect";
import { z } from "zod";
import { pageHead } from "@/client/lib/pageHead";

const verificationIssueSchema = z
  .enum(["invalid_token", "token_expired", "user_not_found", "unknown"])
  .catch("unknown");

const verifyEmailSearchSchema = authRedirectSearchSchema.extend({
  error: z.string().optional(),
  email: z.string().optional(),
});

export const Route = createFileRoute("/verify-email")({
  head: () => pageHead("auth.verifyEmail.pageTitle"),
  validateSearch: verifyEmailSearchSchema,
  component: VerifyEmailPage,
});

function getVerificationErrorMessage(
  error: string | undefined,
  t: ReturnType<typeof useI18n>["t"],
) {
  switch ((error ?? "").toLowerCase()) {
    case "invalid_token":
      return t("auth.verifyEmail.errors.invalidToken");
    case "token_expired":
      return t("auth.verifyEmail.errors.tokenExpired");
    case "user_not_found":
      return t("auth.verifyEmail.errors.userNotFound");
    default:
      return error ? t("auth.verifyEmail.errors.generic") : null;
  }
}

function getVerifyEmailPageCopy({
  isHostedMode,
  errorMessage,
  isPending,
  isRedirecting,
  email,
  t,
}: {
  isHostedMode: boolean;
  errorMessage: string | null;
  isPending: boolean;
  isRedirecting: boolean;
  email: string | undefined;
  t: ReturnType<typeof useI18n>["t"];
}) {
  if (!isHostedMode) {
    return {
      title: t("auth.verifyEmail.title"),
      helperText: t("auth.verifyEmail.unavailableHelper"),
    };
  }

  if (errorMessage) {
    return {
      title: t("auth.verifyEmail.errorTitle"),
      helperText: undefined,
    };
  }

  if (isRedirecting) {
    return {
      title: t("auth.verifyEmail.confirmedTitle"),
      helperText: t("auth.verifyEmail.confirmedHelper"),
    };
  }

  if (isPending) {
    return {
      title: t("auth.verifyEmail.title"),
      helperText: t("auth.verifyEmail.checkingHelper"),
    };
  }

  // Default: the user just signed up (or reloaded this page) and still needs to
  // click the verification link. There is never a sign-in CTA here — an
  // unverified hosted user would be bounced straight back by the verification
  // gate.
  return {
    title: t("auth.verifyEmail.verifyYourEmailTitle"),
    helperText: email
      ? t("auth.verifyEmail.sentToEmail", { email })
      : t("auth.verifyEmail.checkInbox"),
  };
}

function VerifyEmailPage() {
  const { t } = useI18n();
  const search = Route.useSearch();
  const redirectTo = normalizeAuthRedirect(search.redirect);
  const isHostedMode = isHostedClientAuthMode();
  const { data: session, isPending } = useSession();
  const bypassEmailVerification = isEmailVerificationBypassed();
  const errorMessage = getVerificationErrorMessage(search.error, t);
  const verificationIssueType = search.error
    ? verificationIssueSchema.parse(search.error)
    : null;
  const email = search.email ?? session?.user?.email;
  const isVerified = !!session?.user?.emailVerified;
  const [isResending, setIsResending] = useState(false);
  // Verified (or bypass) users are sent on to the app by the effect below; until
  // that lands we show the redirecting state instead of the resend prompt.
  const isRedirecting =
    isVerified || (bypassEmailVerification && Boolean(session?.user?.id));
  const pageCopy = getVerifyEmailPageCopy({
    isHostedMode,
    errorMessage,
    isPending,
    isRedirecting,
    email,
    t,
  });

  useEffect(() => {
    if (
      isPending ||
      (!isVerified && !(bypassEmailVerification && session?.user?.id))
    ) {
      return;
    }

    if (isVerified) {
      captureClientEvent("auth:verification_success", {
        redirect_to: redirectTo,
      });
    }

    // Full page reload instead of client-side navigation: the auth→app
    // transition needs a clean server-side load so that all server function
    // handlers are freshly registered (client-side nav during Vite HMR can
    // hit the server before updated handlers are ready, causing
    // "action is not a function" errors).
    window.location.replace(redirectTo);
  }, [
    bypassEmailVerification,
    isPending,
    isVerified,
    redirectTo,
    session?.user?.id,
  ]);

  useEffect(() => {
    if (!verificationIssueType) {
      return;
    }

    captureClientEvent("auth:verification_issue", {
      issue_type: verificationIssueType,
    });
  }, [verificationIssueType]);

  async function handleResend() {
    if (!email) return;
    setIsResending(true);
    try {
      const callbackURL = new URL("/verify-email", window.location.origin);
      if (redirectTo !== "/")
        callbackURL.searchParams.set("redirect", redirectTo);
      const result = await authClient.sendVerificationEmail({
        email,
        callbackURL: callbackURL.toString(),
      });
      if (result.error) {
        toast.error(
          getAuthErrorMessage(
            result.error,
            t("auth.verifyEmail.errors.resendFailed"),
          ),
        );
        return;
      }
      captureClientEvent("auth:verification_resend");
      toast.success(t("auth.verifyEmail.resendSuccess"));
    } catch {
      toast.error(t("auth.verifyEmail.errors.resendUnavailable"));
    } finally {
      setIsResending(false);
    }
  }

  return (
    <AuthPageShell>
      <AuthPageCard
        title={pageCopy.title}
        helperText={pageCopy.helperText}
        footer={
          <p className="text-sm">
            <Link
              to="/sign-in"
              search={getSignInSearch(redirectTo)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("auth.links.backToSignIn")}
            </Link>
          </p>
        }
      >
        {!isHostedMode ? null : errorMessage ? (
          <p className="text-sm text-destructive">{errorMessage}</p>
        ) : isPending || isRedirecting ? (
          <div className="flex justify-center py-4">
            <Spinner />
          </div>
        ) : email ? (
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            pending={isResending}
            onClick={() => void handleResend()}
          >
            {isResending
              ? t("auth.verifyEmail.resending")
              : t("auth.verifyEmail.resend")}
          </Button>
        ) : null}
      </AuthPageCard>
    </AuthPageShell>
  );
}
