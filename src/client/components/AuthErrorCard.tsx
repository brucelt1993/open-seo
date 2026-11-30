import { useEffect, type ReactNode } from "react";
import { ShieldAlert } from "lucide-react";
import { RichText, useI18n } from "@/client/i18n";
import {
  getErrorCode,
  getStandardErrorMessage,
  getUnexpectedErrorMessage,
} from "@/client/lib/error-messages";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { getClientAuthMode, usesBetterAuthClient } from "@/lib/auth-mode";
import { getSignInHref, getSignInHrefForLocation } from "@/lib/auth-redirect";

const CLOUDFLARE_SETUP_GUIDE_URL =
  "https://github.com/every-app/open-seo/blob/main/docs/SELF_HOSTING_CLOUDFLARE.md#2-configure-authentication-and-secrets";

type CardProps = {
  message: string;
  onRetry: () => void;
};

/**
 * The card for an auth failure, else `fallback`. The route error boundary and
 * the landing redirect both render errors through this, so each auth error
 * code shows the same card everywhere.
 */
export function AuthErrorCard({
  error,
  onRetry,
  fallback,
}: {
  error: unknown;
  onRetry: () => void;
  fallback: ReactNode;
}) {
  useI18n();
  const errorCode = getErrorCode(error);
  if (errorCode !== "AUTH_CONFIG_MISSING" && errorCode !== "UNAUTHENTICATED") {
    return fallback;
  }

  const message = getStandardErrorMessage(error, getUnexpectedErrorMessage());
  return (
    <div className="flex h-full min-w-0 flex-1 items-center justify-center p-4">
      {errorCode === "AUTH_CONFIG_MISSING" ? (
        <AuthConfigErrorCard message={message} onRetry={onRetry} />
      ) : (
        <UnauthenticatedErrorCard message={message} onRetry={onRetry} />
      )}
    </div>
  );
}

const AUTH_MODE_HINT_KEYS: Partial<
  Record<
    ReturnType<typeof getClientAuthMode>,
    | "common.authError.hostedSetupHint"
    | "common.authError.everyAppSetupHint"
    | "common.authError.cloudflareSetupHint"
  >
> = {
  hosted: "common.authError.hostedSetupHint",
  everyapp: "common.authError.everyAppSetupHint",
  cloudflare_access: "common.authError.cloudflareSetupHint",
};

function AuthConfigErrorCard({ message, onRetry }: CardProps) {
  const { t } = useI18n();
  // The hint names the settings of the mode the server actually runs; the
  // alert above already carries the server's exact message.
  const hintKey = AUTH_MODE_HINT_KEYS[getClientAuthMode()] ?? null;

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldAlert className="size-5 text-destructive" />
          {t("common.authError.setupRequiredTitle")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <AlertDescription>{message}</AlertDescription>
        </Alert>

        {hintKey ? (
          <p className="text-muted-foreground">
            <RichText
              id={hintKey}
              components={{
                code: (children) => <code className="mx-1">{children}</code>,
              }}
            />
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost" onClick={onRetry}>
          {t("common.actions.retry")}
        </Button>
        <Button
          nativeButton={false}
          render={
            <a
              href={CLOUDFLARE_SETUP_GUIDE_URL}
              target="_blank"
              rel="noreferrer"
            />
          }
        >
          {t("common.authError.openSetupGuide")}
        </Button>
      </CardFooter>
    </Card>
  );
}

function UnauthenticatedErrorCard({ message, onRetry }: CardProps) {
  const { t } = useI18n();
  // A sign-in page exists wherever Better Auth accounts do.
  const hasSignIn = usesBetterAuthClient();
  const signInHref =
    typeof window === "undefined"
      ? getSignInHref("/")
      : getSignInHrefForLocation(window.location);

  useEffect(() => {
    if (typeof window === "undefined" || !hasSignIn) {
      return;
    }

    window.location.replace(signInHref);
  }, [hasSignIn, signInHref]);

  if (hasSignIn) {
    return null;
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{t("common.authError.authRequiredTitle")}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-muted-foreground">
        <p>{message}</p>
        <p>{t("common.authError.externalAuthHint")}</p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button onClick={onRetry}>{t("common.actions.retry")}</Button>
      </CardFooter>
    </Card>
  );
}
