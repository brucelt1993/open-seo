import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { z } from "zod";
import { useAppForm } from "@/client/components/form/useAppForm";
import { Button } from "@/client/components/ui/button";
import {
  TermsAgreementNotice,
  authInputClassName,
  authSubmitClassName,
} from "@/client/features/auth/AuthPage";
import {
  TURNSTILE_SITE_KEY,
  TurnstileWidget,
  useTurnstileCaptcha,
} from "@/client/features/auth/TurnstileWidget";
import { createPasswordSchema } from "@/client/features/auth/passwordSchema";
import { useI18n } from "@/client/i18n";
import { getAuthErrorMessage } from "@/client/lib/error-messages";
import { getFormError } from "@/client/lib/forms";
import { captureClientEvent } from "@/client/lib/posthog";
import { authClient } from "@/lib/auth-client";
import { getVerifyEmailSearch, toAuthCallbackURL } from "@/lib/auth-redirect";

export function SignUpEmailForm({
  redirectTo,
  postSignupRedirect,
  isHostedMode,
  standalone,
}: {
  redirectTo: string;
  postSignupRedirect: string;
  isHostedMode: boolean;
  standalone: boolean;
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const signUpSchema = useMemo(
    () =>
      z
        .object({
          email: z.string().trim().email(t("auth.validation.invalidEmail")),
          password: createPasswordSchema(t),
          confirmPassword: z.string(),
        })
        .refine((value) => value.password === value.confirmPassword, {
          message: t("auth.validation.passwordsMismatch"),
          path: ["confirmPassword"],
        }),
    [t],
  );

  // Turnstile is active only in hosted mode with a configured site key.
  const isTurnstileEnabled = isHostedMode && Boolean(TURNSTILE_SITE_KEY);
  const captcha = useTurnstileCaptcha();

  const form = useAppForm({
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: signUpSchema,
    },
    onSubmit: async ({ formApi, value }) => {
      const captchaToken = captcha.tokenRef.current;
      try {
        const email = value.email.trim();
        captureClientEvent("auth:sign_up_submit", {
          redirect_to: redirectTo,
        });
        const verificationCallbackURL = new URL(
          "/verify-email",
          window.location.origin,
        );
        const verificationSearch = getVerifyEmailSearch(
          undefined,
          postSignupRedirect,
        );
        if (verificationSearch.redirect) {
          verificationCallbackURL.searchParams.set(
            "redirect",
            verificationSearch.redirect,
          );
        }
        const result = await authClient.signUp.email({
          name: email.split("@")[0] || "OpenSEO User",
          email,
          password: value.password,
          callbackURL: verificationCallbackURL.toString(),
          ...(isTurnstileEnabled && captchaToken
            ? {
                fetchOptions: {
                  headers: { "x-captcha-response": captchaToken },
                },
              }
            : {}),
        });

        if (result.error) {
          // Turnstile tokens are single-use; re-challenge so a retry can succeed.
          if (isTurnstileEnabled) captcha.reset();
          formApi.setErrorMap({
            onSubmit: {
              form: getAuthErrorMessage(
                result.error,
                t("auth.signUp.errors.createFailed"),
              ),
              fields: {},
            },
          });
          return;
        }

        captureClientEvent("auth:sign_up_success", {
          redirect_to: redirectTo,
        });
        if (standalone) {
          // Nothing to verify here, and autoSignIn is off so the operator's
          // create-user never mints a session: sign in explicitly, and the
          // layout sends the new session to redirectTo.
          const signedIn = await authClient.signIn.email({
            email,
            password: value.password,
            callbackURL: toAuthCallbackURL(redirectTo),
          });
          if (signedIn.error) {
            formApi.setErrorMap({
              onSubmit: {
                form: getAuthErrorMessage(
                  signedIn.error,
                  t("auth.signUp.errors.createdSignInToContinue"),
                ),
                fields: {},
              },
            });
          }
          return;
        }
        void navigate({
          to: "/verify-email",
          search: getVerifyEmailSearch(email, postSignupRedirect),
          replace: true,
        });
      } catch {
        if (isTurnstileEnabled) captcha.reset();
        formApi.setErrorMap({
          onSubmit: {
            form: t("auth.signUp.errors.unavailable"),
            fields: {},
          },
        });
      }
    },
  });

  return (
    <form.AppForm>
      <form.Form className="space-y-4">
        <form.AppField name="email">
          {(field) => (
            <field.TextField
              label={t("auth.fields.emailLabel")}
              hideLabel
              className={authInputClassName}
              type="email"
              placeholder={t("auth.fields.emailPlaceholder")}
              autoComplete="email"
              required
            />
          )}
        </form.AppField>
        <form.AppField name="password">
          {(field) => (
            <field.TextField
              label={t("auth.fields.passwordLabel")}
              hideLabel
              className={authInputClassName}
              type="password"
              placeholder={t("auth.fields.passwordPlaceholder")}
              autoComplete="new-password"
              required
            />
          )}
        </form.AppField>
        <form.AppField name="confirmPassword">
          {(field) => (
            <field.TextField
              label={t("auth.fields.confirmPasswordLabel")}
              hideLabel
              className={authInputClassName}
              type="password"
              placeholder={t("auth.fields.confirmPasswordPlaceholder")}
              autoComplete="new-password"
              required
            />
          )}
        </form.AppField>

        {isTurnstileEnabled ? (
          <TurnstileWidget
            onToken={captcha.onToken}
            resetNonce={captcha.resetNonce}
          />
        ) : null}

        <form.Subscribe
          selector={(state) => ({
            submitError: state.errorMap.onSubmit,
            isSubmitting: state.isSubmitting,
          })}
        >
          {({ submitError, isSubmitting }) => {
            const errorMessage = getFormError(submitError);
            return (
              <>
                {errorMessage ? (
                  <p className="text-sm text-destructive">{errorMessage}</p>
                ) : null}
                <Button
                  type="submit"
                  variant="secondary"
                  className={authSubmitClassName}
                  pending={isSubmitting}
                  disabled={isTurnstileEnabled && !captcha.hasToken}
                >
                  {isSubmitting
                    ? t("auth.signUp.submitting")
                    : t("auth.signUp.submit")}
                </Button>
                {isHostedMode ? (
                  <TermsAgreementNotice
                    action={t("auth.signUp.termsCreateAccount")}
                  />
                ) : null}
              </>
            );
          }}
        </form.Subscribe>
      </form.Form>
    </form.AppForm>
  );
}
