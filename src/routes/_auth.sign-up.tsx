import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageLoading } from "@/client/components/Spinner";
import {
  AuthPageCard,
  AuthMethodChooser,
  TermsAgreementNotice,
  authRedirectSearchSchema,
  useAuthPageState,
} from "@/client/features/auth/AuthPage";
import { SignUpEmailForm } from "@/client/features/auth/SignUpEmailForm";
import { signUpStatusQueryOptions } from "@/client/features/auth/signUpStatus";
import { useSocialAuth } from "@/client/features/auth/useSocialAuth";
import { RichText, useI18n } from "@/client/i18n";
import { getSignInSearch } from "@/lib/auth-redirect";
import { z } from "zod";
import { pageHead } from "@/client/lib/pageHead";

const UTM_PARAMS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
] as const;

export const Route = createFileRoute("/_auth/sign-up")({
  head: () => pageHead("nav.signUp"),
  validateSearch: authRedirectSearchSchema.extend({
    // A site checked with the marketing site's free tool; onboarding
    // prefills it, and the website step validates it on save.
    domain: z.string().optional().catch(undefined),
    // An ad's campaign tags, which the marketing site's landing pages carry
    // onto the sign-up link. Passed on through the post-signup redirect so the
    // server can save the campaign on the new account.
    utm_source: z.string().optional().catch(undefined),
    utm_medium: z.string().optional().catch(undefined),
    utm_campaign: z.string().optional().catch(undefined),
    utm_content: z.string().optional().catch(undefined),
    // The method a visitor already picked on the marketing site's ad landing
    // page, so they don't have to pick it again here.
    method: z.enum(["google", "email"]).optional().catch(undefined),
  }),
  component: SignUpPage,
});

function AlreadyHaveAccountFooter({ redirectTo }: { redirectTo: string }) {
  return (
    <p className="text-sm text-foreground/50">
      <RichText
        id="auth.signUp.alreadyHaveAccount"
        components={{
          link: (children) => (
            <Link
              to="/sign-in"
              search={getSignInSearch(redirectTo)}
              className="text-foreground underline underline-offset-2 hover:text-foreground/80 transition-colors"
            >
              {children}
            </Link>
          ),
        }}
      />
    </p>
  );
}

function SignUpPage() {
  const { t } = useI18n();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { redirectTo, isHostedMode, isBetterAuthMode, chatGptEnabled } =
    useAuthPageState(search.redirect);
  const onboardingSearch = new URLSearchParams();
  if (search.domain) onboardingSearch.set("domain", search.domain);
  for (const name of UTM_PARAMS) {
    const value = search[name];
    if (value) onboardingSearch.set(name, value);
  }
  const postSignupRedirect =
    redirectTo !== "/"
      ? redirectTo
      : onboardingSearch.size > 0
        ? `/onboarding?${onboardingSearch.toString()}`
        : "/onboarding";
  const [showEmailForm, setShowEmailForm] = useState(search.method === "email");
  const google = useSocialAuth("google", { redirectTo, postSignupRedirect });
  const chatGpt = useSocialAuth("chatgpt", { redirectTo, postSignupRedirect });

  // Sent from a "Continue with Google" button: go straight to Google. `method`
  // leaves the URL first, so Back from Google's page shows the buttons here
  // instead of opening Google again.
  const startedGoogle = useRef(false);
  useEffect(() => {
    if (search.method !== "google" || !isHostedMode || startedGoogle.current) {
      return;
    }
    startedGoogle.current = true;
    void navigate({
      to: "/sign-up",
      search: { ...search, method: undefined },
      replace: true,
    });
    void google.start();
  }, [google, isHostedMode, navigate, search]);

  // The standalone Docker edition: no Google, no email verification, and the
  // server accepts a sign-up only for the first account or an invited address
  // (src/server/standalone/sign-up.ts).
  const standalone = isBetterAuthMode && !isHostedMode;
  const invited = redirectTo.startsWith("/accept-invitation/");
  const signUpStatus = useQuery({
    ...signUpStatusQueryOptions(),
    enabled: standalone,
  });
  const firstAccount = signUpStatus.data?.firstAccount === true;
  const emailFormVisible = showEmailForm || standalone;

  if (standalone && !firstAccount && !invited) {
    if (signUpStatus.isPending) return <PageLoading />;
    return (
      <AuthPageCard
        title={t("auth.signUp.closedTitle")}
        helperText={t("auth.signUp.closedHelper")}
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
        {null}
      </AuthPageCard>
    );
  }

  return (
    <AuthPageCard
      title={
        firstAccount ? t("auth.signUp.adminTitle") : t("auth.signUp.title")
      }
      helperText={
        firstAccount
          ? t("auth.signUp.adminHelper")
          : invited
            ? t("auth.signUp.invitedHelper")
            : undefined
      }
      footer={
        standalone ? (
          firstAccount ? null : (
            <AlreadyHaveAccountFooter redirectTo={redirectTo} />
          )
        ) : isHostedMode ? (
          showEmailForm ? (
            <button
              type="button"
              className="text-sm text-foreground underline underline-offset-2 hover:text-foreground/80 transition-colors"
              onClick={() => {
                setShowEmailForm(false);
                google.clearError();
              }}
            >
              {t("auth.signUp.backToSignup")}
            </button>
          ) : (
            <div className="space-y-4">
              <AlreadyHaveAccountFooter redirectTo={redirectTo} />
            </div>
          )
        ) : null
      }
    >
      {!emailFormVisible ? (
        <>
          <AuthMethodChooser
            googleLabel={t("auth.methods.continueWithGoogle")}
            disabled={!isHostedMode}
            google={google}
            chatGpt={chatGptEnabled ? chatGpt : undefined}
            onContinueWithEmail={() => {
              setShowEmailForm(true);
              google.clearError();
              chatGpt.clearError();
            }}
          />
          {isHostedMode ? (
            <TermsAgreementNotice action={t("auth.signUp.termsContinue")} />
          ) : null}
          {(google.error ?? chatGpt.error) ? (
            <p className="text-sm text-destructive">
              {google.error ?? chatGpt.error}
            </p>
          ) : null}
        </>
      ) : (
        <SignUpEmailForm
          redirectTo={redirectTo}
          postSignupRedirect={postSignupRedirect}
          isHostedMode={isHostedMode}
          standalone={standalone}
        />
      )}
    </AuthPageCard>
  );
}
