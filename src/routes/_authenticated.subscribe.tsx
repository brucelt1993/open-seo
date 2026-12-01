import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { StatusScreen } from "@/client/components/StatusScreen";
import {
  billingAccountQueryOptions,
  prefetchBillingAccount,
} from "@/client/features/billing/billingAccountQuery";
import {
  openUpgradeCheckout,
  prefetchUpgradeCheckout,
} from "@/client/features/billing/checkout";
import { AnnualPlanDialog } from "@/client/features/billing/AnnualPlanDialog";
import {
  getLocalizedPlanName,
  TIER_COPY_KEYS,
} from "@/client/features/billing/billingPlanDisplay";
import { PlanChangeAction } from "@/client/features/billing/PlanChange";
import { UpgradePlanDialog } from "@/client/features/billing/UpgradePlanDialog";
import { PlanOfferCard } from "@/client/features/billing/PlanOfferCard";
import {
  SubscribeFinalizingScreen,
  SubscribeFooter,
  SubscribeHeader,
  SubscribeUnavailableScreen,
} from "@/client/features/billing/SubscribeSections";
import {
  TIERS,
  isTier,
  type Tier,
} from "@/client/features/billing/subscribe-tiers";
import { useI18n } from "@/client/i18n";
import { captureClientEvent } from "@/client/lib/posthog";
import { useSession } from "@/lib/auth-client";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { getSubscribeRouteState } from "@/client/features/billing/route-state";
import { normalizeAuthRedirect } from "@/lib/auth-redirect";
import { useCanManageBilling } from "@/client/features/team/organizationQueries";
import { SUPPORT_EMAIL } from "@/client/lib/support";
import { Button } from "@/client/components/ui/button";
import { pageHead } from "@/client/lib/pageHead";
import { isMonthlyPlan } from "@/shared/billing";

// How long the post-checkout "finalizing" screen polls Autumn before giving
// up and letting the user through anyway, and how often it polls.
const FINALIZING_TIMEOUT_MS = 30_000;
const FINALIZING_POLL_MS = 1000;

export const Route = createFileRoute("/_authenticated/subscribe")({
  head: () => pageHead("billing.subscribe.pageTitle"),
  // The loader fills the module-scoped query client, so keep it out of server
  // requests: one worker isolate must not cache another account's billing.
  ssr: false,
  validateSearch: (
    search: Record<string, unknown>,
  ): {
    upgrade?: true;
    redirect?: string;
    checkout?: "success";
    plan?: Tier;
    billing?: "yearly";
  } => ({
    upgrade:
      search.upgrade === true || search.upgrade === "true" ? true : undefined,
    redirect:
      typeof search.redirect === "string"
        ? normalizeAuthRedirect(search.redirect)
        : undefined,
    checkout: search.checkout === "success" ? "success" : undefined,
    plan: isTier(search.plan) ? search.plan : undefined,
    billing: search.billing === "yearly" ? "yearly" : undefined,
  }),
  loaderDeps: ({ search: { upgrade, checkout, plan, billing } }) => ({
    upgrade,
    checkout,
    plan,
    billing,
  }),
  // Start the billing read alongside the session check, not after it. Upgrade
  // links outside Billing land here with ?upgrade=true, and hovering one
  // preloads this route, so the checkout link starts before the click.
  loader: ({ deps }) => {
    prefetchBillingAccount();
    if (deps.upgrade && deps.checkout !== "success") {
      prefetchUpgradeCheckout(
        checkoutPlanId(deps.plan ?? "base", deps.billing === "yearly"),
      );
    }
  },
  component: SubscribePage,
});

function checkoutPlanId(tier: Tier, yearly: boolean) {
  return yearly ? TIERS[tier].annual.planId : TIERS[tier].offer.planId;
}

function SubscribePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const {
    upgrade: isUpgradeFlow,
    redirect,
    checkout,
    plan: requestedPlan,
    billing,
  } = Route.useSearch();
  const { data: session } = useSession();
  // The plan whose checkout is opening, so only its button spins.
  const [attachingPlan, setAttachingPlan] = useState<Tier | null>(null);
  // The pricing page's Yearly switch carries over with ?billing=yearly.
  const [yearly, setYearly] = useState(billing === "yearly");
  // The yearly dialog, for a subscriber who picks a yearly plan, keeps its
  // last plan so its text doesn't blank out while it animates closed.
  const [annualPlan, setAnnualPlan] = useState<Tier>("base");
  const [annualDialogOpen, setAnnualDialogOpen] = useState(false);
  // Kept after closing, like the yearly dialog's plan.
  const [upgradeTier, setUpgradeTier] = useState<Tier>("pro");
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [finalizingTimedOut, setFinalizingTimedOut] = useState(false);
  const checkoutCompleted = checkout === "success";

  const accountQuery = useQuery({
    ...billingAccountQueryOptions(),
    // Autumn can lag Stripe by a few seconds after checkout; poll until the
    // subscription shows up so the just-paid user isn't shown the paywall
    // again. An interval never cancels a read in flight, unlike refetch().
    refetchInterval: (query) =>
      checkoutCompleted &&
      !finalizingTimedOut &&
      query.state.data?.planStatus !== "paid"
        ? FINALIZING_POLL_MS
        : false,
  });
  const account = accountQuery.data;
  const paidPlanId = account?.paidPlanId ?? null;
  const paidPlanName = account?.paidPlanName ?? null;

  // Checkout is owner-only; other members hitting the paywall are pointed at
  // their organization owner instead of a Subscribe button that would 403.
  const canManageBilling = useCanManageBilling();

  const subscribeRouteState = getSubscribeRouteState({
    isCustomerLoading: accountQuery.isPending,
    isCustomerError: accountQuery.isError,
    hasCustomerData: account !== undefined,
    hasManagedAccess: account?.hasManagedAccess ?? false,
    planStatus: account?.planStatus ?? "free",
    isUpgradeFlow: isUpgradeFlow === true,
    isPlanChange:
      isMonthlyPlan(paidPlanId) &&
      (isUpgradeFlow === true || requestedPlan !== undefined),
    checkoutCompleted,
    finalizingTimedOut,
  });
  const isChangingPlan = subscribeRouteState === "changePlan";
  const highlightedPlan = requestedPlan ?? (isChangingPlan ? null : "base");

  // Armed once on landing with checkout=success (not on the finalizing state,
  // which a refetch with no cached data can leave for "loading" and re-enter)
  // so the deadline is a hard bound from arrival.
  useEffect(() => {
    if (!checkoutCompleted || finalizingTimedOut) return;
    const timeout = setTimeout(
      () => setFinalizingTimedOut(true),
      FINALIZING_TIMEOUT_MS,
    );
    return () => clearTimeout(timeout);
  }, [checkoutCompleted, finalizingTimedOut]);

  useEffect(() => {
    if (subscribeRouteState === "redirectToApp") {
      if (checkoutCompleted) {
        captureClientEvent("billing:checkout_success");
      } else if (requestedPlan && paidPlanId) {
        // A paying customer whose plan changes through support (yearly, or
        // granted by hand) followed a pricing-page plan link; say so
        // instead of a silent redirect.
        const wanted = TIERS[requestedPlan].offer;
        const wantedName = getLocalizedPlanName(wanted.planId, wanted.name, t);
        const currentName = getLocalizedPlanName(paidPlanId, paidPlanName, t);
        toast.info(
          paidPlanId === wanted.planId
            ? t("billing.subscribe.alreadyOnPlan", { plan: wantedName })
            : t("billing.subscribe.onPlan", { plan: currentName }),
          {
            id: "subscribe-plan-switch",
            description:
              paidPlanId === wanted.planId
                ? undefined
                : t("billing.subscribe.switchByEmailHint", {
                    plan: wantedName,
                    email: SUPPORT_EMAIL,
                  }),
            duration: 10_000,
          },
        );
      }
      void navigate({ href: redirect ?? "/", replace: true });
    }
  }, [
    checkoutCompleted,
    navigate,
    paidPlanId,
    paidPlanName,
    redirect,
    requestedPlan,
    subscribeRouteState,
    t,
  ]);

  useEffect(() => {
    if (subscribeRouteState === "showPaywall" && !isUpgradeFlow) {
      captureClientEvent("billing:paywall_viewed");
    }
  }, [isUpgradeFlow, subscribeRouteState]);

  if (
    subscribeRouteState === "loading" ||
    subscribeRouteState === "redirectToApp"
  ) {
    return <StatusScreen pending />;
  }

  if (subscribeRouteState === "finalizing") {
    return <SubscribeFinalizingScreen />;
  }

  if (subscribeRouteState === "error") {
    return (
      <SubscribeUnavailableScreen
        cause={accountQuery.error}
        onRetry={() => void accountQuery.refetch()}
        isRetrying={accountQuery.isFetching}
      />
    );
  }

  async function handleSubscribe(tier: Tier) {
    setError(null);
    setAttachingPlan(tier);

    try {
      await openUpgradeCheckout(checkoutPlanId(tier, yearly));
    } catch (err) {
      setError(
        getStandardErrorMessage(err, t("billing.subscribe.checkoutFailed")),
      );
      setAttachingPlan(null);
    }
  }

  function openAnnualDialog(tier: Tier) {
    setAnnualPlan(tier);
    setAnnualDialogOpen(true);
    captureClientEvent("billing:annual_plan_interest", {
      planId: TIERS[tier].offer.planId,
    });
  }

  const firstName = session?.user?.name?.split(" ")[0] || "";
  const title = isChangingPlan
    ? t("billing.subscribe.titleChange")
    : isUpgradeFlow
      ? t("billing.subscribe.titleUpgrade")
      : firstName
        ? t("billing.subscribe.titleWelcomeNamed", { name: firstName })
        : t("billing.subscribe.titleWelcome");

  return (
    // The top padding clears the pinned Back to app and account buttons.
    <div className="w-full max-w-5xl space-y-8 pt-12 pb-4">
      <SubscribeHeader
        isUpgradeFlow={Boolean(isUpgradeFlow)}
        onBack={() => void navigate({ to: "/", replace: true })}
        email={session?.user?.email}
        title={title}
        yearly={yearly}
        onYearlyChange={setYearly}
      />

      <div className="grid gap-4 md:grid-cols-3">
        {Object.keys(TIERS)
          .filter(isTier)
          .map((tier) => {
            const { offer, annual } = TIERS[tier];
            const copy = TIER_COPY_KEYS[tier];
            return (
              <PlanOfferCard
                key={tier}
                offer={offer}
                description={t(copy.descriptionKey)}
                priceUsd={yearly ? annual.priceUsd : offer.priceUsd}
                period={yearly ? "year" : "month"}
                features={copy.featureKeys.map((key) => t(key))}
                highlighted={tier === highlightedPlan}
              >
                {!canManageBilling ? null : isChangingPlan ? (
                  <PlanChangeAction
                    offer={offer}
                    currentPlanId={paidPlanId}
                    highlighted={tier === highlightedPlan}
                    yearly={yearly}
                    onUpgrade={() => {
                      setUpgradeTier(tier);
                      setUpgradeDialogOpen(true);
                    }}
                    onSwitchToYearly={() => openAnnualDialog(tier)}
                  />
                ) : (
                  <Button
                    className="w-full"
                    variant={tier === highlightedPlan ? "default" : "outline"}
                    pending={attachingPlan === tier}
                    // One checkout at a time: a second one would replace the first.
                    disabled={attachingPlan !== null}
                    onClick={() => void handleSubscribe(tier)}
                  >
                    {attachingPlan === tier
                      ? t("billing.subscribe.redirecting")
                      : t("billing.subscribe.subscribe")}
                  </Button>
                )}
              </PlanOfferCard>
            );
          })}
      </div>

      {error || !canManageBilling ? (
        <div className="mx-auto max-w-md space-y-2 text-center text-sm">
          {error ? (
            <p role="alert" className="text-destructive">
              {error}
            </p>
          ) : null}
          {canManageBilling ? null : (
            <p className="text-muted-foreground">
              {t(
                isChangingPlan
                  ? "billing.subscribe.ownerOnlyChange"
                  : "billing.subscribe.ownerOnlySubscribe",
              )}
            </p>
          )}
        </div>
      ) : null}

      <SubscribeFooter />

      <AnnualPlanDialog
        open={annualDialogOpen}
        onOpenChange={setAnnualDialogOpen}
        planId={TIERS[annualPlan].offer.planId}
        planName={TIERS[annualPlan].offer.name}
        annualPriceUsd={TIERS[annualPlan].annual.priceUsd}
      />

      {isChangingPlan ? (
        <UpgradePlanDialog
          open={upgradeDialogOpen}
          onOpenChange={setUpgradeDialogOpen}
          offer={TIERS[upgradeTier].offer}
        />
      ) : null}
    </div>
  );
}
