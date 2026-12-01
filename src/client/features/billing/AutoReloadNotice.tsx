import { useState } from "react";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import type { useCreditBalance } from "@/client/features/billing/useCreditBalance";
import { useI18n, type TranslationKey } from "@/client/i18n";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { SUPPORT_EMAIL } from "@/client/lib/support";
import { createBillingPortalSession } from "@/serverFunctions/billing";
import {
  AUTO_RELOAD_CARD_FAILURE_REASONS,
  AUTO_RELOAD_MAX_MONTHLY_USD,
  BILLING_ROUTE,
} from "@/shared/billing";

type AutoReload = NonNullable<
  ReturnType<typeof useCreditBalance>["autoReload"]
>;
type AutoReloadState = ReturnType<typeof useCreditBalance>["autoReloadState"];

// What the one-click raise adds once the cycle's budget is spent.
const BUDGET_RAISE_STEP_USD = 50;

// Why a reload did not go through, in the customer's terms, for the reasons
// in AUTO_RELOAD_CARD_FAILURE_REASONS. Anything else is ours and gets support.
const CARD_FAILURE_KEYS = {
  charge_failed: "billing.autoReload.failure.chargeFailed",
  suspended_after_failures: "billing.autoReload.failure.suspended",
  missing_payment_method: "billing.autoReload.failure.missingMethod",
  payment_method_not_supported: "billing.autoReload.failure.unsupportedMethod",
  payment_method_delayed: "billing.autoReload.failure.delayedMethod",
} as const satisfies Record<string, TranslationKey>;

function isCardFailureKey(
  reason: string,
): reason is keyof typeof CARD_FAILURE_KEYS {
  return Object.hasOwn(CARD_FAILURE_KEYS, reason);
}

/** The last failed reload, or the cycle's budget being spent. */
export function AutoReloadNotice({
  saved,
  state,
  canRetry,
  resetDate,
  onRaise,
  pending,
}: {
  saved: AutoReload;
  state: AutoReloadState;
  /** Whether saving below charges the card again, which is the retry. */
  canRetry: boolean;
  resetDate: string | null;
  /** Saves a higher budget at once; absent when saving would charge the card. */
  onRaise: ((monthlyLimitUsd: number) => void) | undefined;
  pending: boolean;
}) {
  const { t, locale, formatDate } = useI18n();

  // A failure is news while reloads are expected; off, it is history.
  if (saved.enabled && saved.failure) {
    const isCardFailure = AUTO_RELOAD_CARD_FAILURE_REASONS.has(
      saved.failure.reason,
    );
    const reasonKey = isCardFailureKey(saved.failure.reason)
      ? CARD_FAILURE_KEYS[saved.failure.reason]
      : "billing.autoReload.failure.generic";
    return (
      <Alert variant="destructive">
        <AlertDescription className="space-y-2">
          <p>
            {isCardFailure
              ? t("billing.autoReload.noticeFailed", {
                  date: formatDate(saved.failure.at, {
                    month: "short",
                    day: "numeric",
                  }),
                  reason: t(reasonKey),
                  nextStep: t(
                    canRetry
                      ? "billing.autoReload.noticeRetryHint"
                      : "billing.autoReload.noticeNextTimeHint",
                  ),
                })
              : t("billing.autoReload.noticeBroken", { email: SUPPORT_EMAIL })}
          </p>
          {isCardFailure ? <UpdateCardButton /> : null}
        </AlertDescription>
      </Alert>
    );
  }
  if (state === "budget_spent") {
    const raised = Math.min(
      saved.monthlyLimitUsd + BUDGET_RAISE_STEP_USD,
      AUTO_RELOAD_MAX_MONTHLY_USD,
    );
    // At the maximum there is nothing to raise; the reset is the way out.
    const canRaise = raised > saved.monthlyLimitUsd;
    const pausedMessage = resetDate
      ? t("billing.autoReload.noticeBudgetPausedUntil", {
          limit: saved.monthlyLimitUsd,
          date: resetDate,
        })
      : t("billing.autoReload.noticeBudgetPaused", {
          limit: saved.monthlyLimitUsd,
        });
    return (
      <Alert variant="warning">
        <AlertDescription className="space-y-2">
          <p>
            {pausedMessage}
            {canRaise
              ? `${locale === "zh-CN" ? "" : " "}${t("billing.autoReload.noticeRaiseHint")}`
              : ""}
          </p>
          {onRaise && canRaise ? (
            <Button
              variant="outline"
              size="sm"
              pending={pending}
              disabled={pending}
              onClick={() => onRaise(raised)}
            >
              {t("billing.autoReload.raiseBudget", { amount: raised })}
            </Button>
          ) : null}
        </AlertDescription>
      </Alert>
    );
  }
  return null;
}

/** Opens the Stripe billing portal, where the card on file is changed. */
export function UpdateCardButton() {
  const { t } = useI18n();
  const [isOpening, setIsOpening] = useState(false);

  async function openPortal() {
    setIsOpening(true);
    try {
      window.location.assign(
        await createBillingPortalSession({ data: { returnTo: BILLING_ROUTE } }),
      );
    } catch (error) {
      setIsOpening(false);
      toast.error(
        getStandardErrorMessage(error, t("billing.summary.portalError")),
      );
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      pending={isOpening}
      onClick={() => void openPortal()}
    >
      {isOpening
        ? t("billing.autoReload.openingStripe")
        : t("billing.autoReload.updateCard")}
    </Button>
  );
}
