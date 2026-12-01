import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useAppForm } from "@/client/components/form/useAppForm";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import {
  AuthPageCard,
  AuthPageShell,
  authRedirectSearchSchema,
} from "@/client/features/auth/AuthPage";
import { createPasswordSchema } from "@/client/features/auth/passwordSchema";
import { useI18n } from "@/client/i18n";
import { getAuthErrorMessage } from "@/client/lib/error-messages";
import { getFormError } from "@/client/lib/forms";
import { authClient } from "@/lib/auth-client";
import { isHostedClientAuthMode } from "@/lib/auth-mode";
import { getSignInSearch, normalizeAuthRedirect } from "@/lib/auth-redirect";
import { z } from "zod";
import { pageHead } from "@/client/lib/pageHead";

const resetPasswordSearchSchema = authRedirectSearchSchema.extend({
  error: z.string().optional(),
  token: z.string().optional(),
});

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("auth.resetPassword.pageTitle"),
  validateSearch: resetPasswordSearchSchema,
  component: ResetPasswordPage,
});

function getResetPasswordErrorMessage(
  error: string | undefined,
  t: ReturnType<typeof useI18n>["t"],
) {
  switch ((error ?? "").toLowerCase()) {
    case "invalid_token":
      return t("auth.resetPassword.errors.invalidToken");
    case "token_expired":
      return t("auth.resetPassword.errors.tokenExpired");
    default:
      return error ? t("auth.resetPassword.errors.genericLink") : null;
  }
}

function getResetPasswordPageCopy({
  isHostedMode,
  isComplete,
  routeError,
  hasToken,
  t,
}: {
  isHostedMode: boolean;
  isComplete: boolean;
  routeError: string | null;
  hasToken: boolean;
  t: ReturnType<typeof useI18n>["t"];
}) {
  if (!isHostedMode) {
    return {
      title: t("auth.resetPassword.title"),
      helperText: t("auth.resetPassword.unavailableHelper"),
    };
  }

  if (isComplete) {
    return {
      title: t("auth.resetPassword.completeTitle"),
      helperText: t("auth.resetPassword.completeHelper"),
    };
  }

  if (routeError || !hasToken) {
    return {
      title: t("auth.resetPassword.expiredTitle"),
      helperText: routeError || t("auth.resetPassword.errors.invalidToken"),
    };
  }

  return {
    title: t("auth.resetPassword.title"),
    helperText: t("auth.resetPassword.helper"),
  };
}

function ResetPasswordPage() {
  const { t } = useI18n();
  const search = Route.useSearch();
  const redirectTo = normalizeAuthRedirect(search.redirect);
  const isHostedMode = isHostedClientAuthMode();
  const routeError = getResetPasswordErrorMessage(search.error, t);
  const token = search.token;
  const resetPasswordSchema = useMemo(
    () =>
      z
        .object({
          password: createPasswordSchema(t),
          confirmPassword: z.string(),
        })
        .refine((value) => value.password === value.confirmPassword, {
          message: t("auth.validation.passwordsMismatch"),
          path: ["confirmPassword"],
        }),
    [t],
  );
  const form = useAppForm({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
    validators: {
      onSubmit: resetPasswordSchema,
    },
    // The form only renders when the URL carries a token.
    onSubmit: async ({ formApi, value }) => {
      try {
        const result = await authClient.resetPassword({
          newPassword: value.password,
          token,
        });

        if (result.error) {
          const invalidTokenCopy = t(
            "auth.resetPassword.errors.invalidTokenSubmit",
          );
          formApi.setErrorMap({
            onSubmit: {
              form:
                result.error.code === "INVALID_TOKEN"
                  ? invalidTokenCopy
                  : getAuthErrorMessage(result.error, invalidTokenCopy),
              fields: {},
            },
          });
          return;
        }
      } catch {
        formApi.setErrorMap({
          onSubmit: {
            form: t("auth.resetPassword.errors.unavailable"),
            fields: {},
          },
        });
      }
    },
  });

  return (
    <AuthPageShell>
      <form.Subscribe
        selector={(state) => ({
          isComplete: state.isSubmitSuccessful && !state.errorMap.onSubmit,
          submitError: state.errorMap.onSubmit,
          isSubmitting: state.isSubmitting,
        })}
      >
        {({ isComplete, submitError, isSubmitting }) => {
          const errorMessage = getFormError(submitError);
          const pageCopy = getResetPasswordPageCopy({
            isHostedMode,
            isComplete,
            routeError,
            hasToken: !!token,
            t,
          });

          return (
            <AuthPageCard
              title={pageCopy.title}
              helperText={pageCopy.helperText}
              footer={
                isComplete ? undefined : (
                  <p className="text-sm">
                    <Link
                      to="/sign-in"
                      search={getSignInSearch(redirectTo)}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {t("nav.signIn")}
                    </Link>
                  </p>
                )
              }
            >
              {!isHostedMode ? null : isComplete ? (
                <Button
                  nativeButton={false}
                  variant="secondary"
                  className="w-full"
                  render={
                    <Link to="/sign-in" search={getSignInSearch(redirectTo)} />
                  }
                >
                  {t("auth.resetPassword.continueToSignIn")}
                </Button>
              ) : routeError || !token ? (
                <Button
                  nativeButton={false}
                  variant="secondary"
                  className="w-full"
                  render={
                    <Link
                      to="/forgot-password"
                      search={getSignInSearch(redirectTo)}
                    />
                  }
                >
                  {t("auth.resetPassword.requestNewLink")}
                </Button>
              ) : (
                <form.AppForm>
                  <form.Form className="space-y-4">
                    <form.AppField name="password">
                      {(field) => (
                        <field.TextField
                          label={t("auth.fields.newPasswordLabel")}
                          type="password"
                          placeholder={t("auth.fields.newPasswordPlaceholder")}
                          autoComplete="new-password"
                          required
                        />
                      )}
                    </form.AppField>
                    <form.AppField name="confirmPassword">
                      {(field) => (
                        <field.TextField
                          label={t("auth.fields.confirmNewPasswordLabel")}
                          type="password"
                          placeholder={t(
                            "auth.fields.confirmNewPasswordPlaceholder",
                          )}
                          autoComplete="new-password"
                          required
                        />
                      )}
                    </form.AppField>

                    {errorMessage ? (
                      <Alert variant="destructive">
                        <AlertDescription>{errorMessage}</AlertDescription>
                      </Alert>
                    ) : null}
                    <Button
                      type="submit"
                      variant="secondary"
                      className="w-full"
                      pending={isSubmitting}
                    >
                      {isSubmitting
                        ? t("auth.resetPassword.submitting")
                        : t("auth.resetPassword.submit")}
                    </Button>
                  </form.Form>
                </form.AppForm>
              )}
            </AuthPageCard>
          );
        }}
      </form.Subscribe>
    </AuthPageShell>
  );
}
