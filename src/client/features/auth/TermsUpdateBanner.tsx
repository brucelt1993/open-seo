import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/client/components/ui/button";
import { RichText, useI18n } from "@/client/i18n";
import { AppBanner } from "@/client/layout/AppBanner";
import { useSession } from "@/lib/auth-client";
import { acceptTermsUpdate } from "@/serverFunctions/terms";
import {
  CURRENT_TERMS_EFFECTIVE_DATE,
  CURRENT_TERMS_VERSION,
  PRIVACY_URL,
  TERMS_URL,
} from "@/shared/terms";

// Asks existing users to affirmatively accept updated Terms. It never blocks
// the app: a user who doesn't accept stays on their prior agreement.
export function TermsUpdateBanner() {
  const { t, formatDate } = useI18n();
  const { data: session, refetch } = useSession();
  const acceptMutation = useMutation({
    mutationFn: () => acceptTermsUpdate(),
    // The session is served from a signed cookie cache, so bypass it to pick
    // up the new acceptance and hide the banner.
    onSuccess: () => refetch({ query: { disableCookieCache: true } }),
    onError: () => toast.error(t("auth.terms.acceptFailed")),
  });

  if (!session || session.user.termsAcceptedVersion === CURRENT_TERMS_VERSION) {
    return null;
  }

  // Parse non-ISO calendar dates as UTC midnight so timeZone: "UTC" never
  // shifts the day backward in UTC+ timezones.
  const termsDate =
    /^\d{4}-\d{2}-\d{2}/.test(CURRENT_TERMS_EFFECTIVE_DATE) ||
    /(?:UTC|GMT|Z|[+-]\d{2}:?\d{2})$/i.test(CURRENT_TERMS_EFFECTIVE_DATE)
      ? CURRENT_TERMS_EFFECTIVE_DATE
      : `${CURRENT_TERMS_EFFECTIVE_DATE} UTC`;
  const effectiveDate = formatDate(termsDate, {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <AppBanner variant="info">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span>
          <RichText
            id="auth.terms.bannerText"
            values={{ date: effectiveDate }}
            components={{
              terms: (children) => (
                <a href={TERMS_URL} target="_blank" rel="noreferrer">
                  {children}
                </a>
              ),
              privacy: (children) => (
                <a href={PRIVACY_URL} target="_blank" rel="noreferrer">
                  {children}
                </a>
              ),
            }}
          />
        </span>
        <Button
          size="sm"
          pending={acceptMutation.isPending}
          onClick={() => acceptMutation.mutate()}
        >
          {t("auth.terms.accept")}
        </Button>
      </div>
    </AppBanner>
  );
}
