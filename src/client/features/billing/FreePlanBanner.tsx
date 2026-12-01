import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { AppBanner } from "@/client/layout/AppBanner";
import { BASE_PLAN_OFFER } from "@/client/features/billing/plan-offers";
import { useCreditBalance } from "@/client/features/billing/useCreditBalance";
import { RichText, useI18n } from "@/client/i18n";
import { captureClientEvent } from "@/client/lib/posthog";
import { useCanManageBilling } from "@/client/features/team/organizationQueries";
import { BILLING_ROUTE, SUBSCRIBE_ROUTE } from "@/shared/billing";

const BANNER_LINK_CLASS =
  "font-medium text-primary underline-offset-4 hover:underline";

export function FreePlanBanner() {
  const { t } = useI18n();
  const {
    accountQuery,
    isFreePlan,
    isOutOfCredits,
    isLowCredits,
    refillDate,
    autoReload,
    autoReloadState,
    isPausedByBudget,
  } = useCreditBalance();
  const canManageBilling = useCanManageBilling();
  const showsOutOfCredits = Boolean(accountQuery.data) && isOutOfCredits;

  useEffect(() => {
    if (showsOutOfCredits)
      captureClientEvent("billing:out_of_credits_shown", { surface: "banner" });
  }, [showsOutOfCredits]);

  if (!accountQuery.data) {
    return null;
  }

  const billingLink = (children: React.ReactNode) => (
    <Link to={BILLING_ROUTE} className={BANNER_LINK_CLASS}>
      {children}
    </Link>
  );
  const upgradeLink = (children: React.ReactNode) => (
    <Link
      to={SUBSCRIBE_ROUTE}
      search={{ upgrade: true }}
      className={BANNER_LINK_CLASS}
    >
      {children}
    </Link>
  );

  // Credits may be in the balance, but the budget holds them back; buying
  // more would not help, only raising it does.
  if (isPausedByBudget && autoReload) {
    return (
      <AppBanner variant="warning">
        {canManageBilling ? (
          refillDate ? (
            <RichText
              id="billing.banner.budgetOwnerUntil"
              values={{ limit: autoReload.monthlyLimitUsd, date: refillDate }}
              components={{ link: billingLink }}
            />
          ) : (
            <RichText
              id="billing.banner.budgetOwner"
              values={{ limit: autoReload.monthlyLimitUsd }}
              components={{ link: billingLink }}
            />
          )
        ) : refillDate ? (
          t("billing.banner.budgetMemberUntil", { date: refillDate })
        ) : (
          t("billing.banner.budgetMember")
        )}
      </AppBanner>
    );
  }

  // Out of credits with auto-reload on and working means Autumn is charging
  // the card right now; a "buy more" notice would have them pay twice.
  if (!isFreePlan && isOutOfCredits && autoReloadState === "on" && autoReload) {
    return (
      <AppBanner variant="info">
        {t("billing.banner.autoReloading", { amount: autoReload.amountUsd })}
      </AppBanner>
    );
  }

  // Only the owner can change the plan or buy credits, so a link would lead
  // everyone else to a page where they can't act.
  if (!canManageBilling && (isOutOfCredits || isLowCredits)) {
    return (
      <AppBanner variant={isOutOfCredits ? "destructive" : "warning"}>
        {t(
          isOutOfCredits
            ? autoReloadState === "card_failed"
              ? "billing.banner.memberOutCardFailed"
              : "billing.banner.memberOut"
            : "billing.banner.memberLow",
        )}
      </AppBanner>
    );
  }

  if (isOutOfCredits) {
    return (
      <AppBanner variant="destructive">
        {isFreePlan ? (
          <RichText
            id="billing.banner.outFree"
            values={{ amount: BASE_PLAN_OFFER.monthlyCreditsUsd }}
            components={{ link: upgradeLink }}
          />
        ) : autoReloadState === "card_failed" ? (
          <RichText
            id="billing.banner.outCardFailed"
            components={{ link: billingLink }}
          />
        ) : autoReloadState === "failed" ? (
          <RichText
            id="billing.banner.outAutoReloadFailed"
            components={{ link: billingLink }}
          />
        ) : refillDate ? (
          <RichText
            id="billing.banner.outPaidWithDate"
            values={{ date: refillDate }}
            components={{ link: billingLink }}
          />
        ) : (
          <RichText
            id="billing.banner.outPaid"
            components={{ link: billingLink }}
          />
        )}
      </AppBanner>
    );
  }

  if (isLowCredits) {
    return (
      <AppBanner variant="warning">
        {isFreePlan ? (
          <RichText
            id="billing.banner.lowFree"
            components={{ link: upgradeLink }}
          />
        ) : (
          <RichText
            id="billing.banner.lowPaid"
            components={{ link: billingLink }}
          />
        )}
      </AppBanner>
    );
  }

  if (isFreePlan) {
    return (
      <AppBanner variant="info">
        <RichText
          id="billing.banner.freeEnjoy"
          components={{
            upgrade: upgradeLink,
            support: (children) => (
              <Link to="/support" className={BANNER_LINK_CLASS}>
                {children}
              </Link>
            ),
          }}
        />
      </AppBanner>
    );
  }

  return null;
}
