import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { GateCard } from "@/client/components/GateCard";
import { SkeletonCard } from "@/client/components/SkeletonPresets";
import { Button } from "@/client/components/ui/button";
import { getLocalizedPlanName } from "@/client/features/billing/billingPlanDisplay";
import { useHostedPlanGate } from "@/client/features/billing/HostedPlanGate";
import { BASE_PLAN_OFFER } from "@/client/features/billing/plan-offers";
import { useI18n } from "@/client/i18n";
import { SUBSCRIBE_ROUTE } from "@/shared/billing";

export type PaidPlanGateCopy = {
  feature: string;
  description: string;
  features: { icon: LucideIcon; title: string; body: string }[];
  /** A second action that keeps a free user moving, such as a free feature. */
  alternative?: ReactNode;
};

/**
 * Stands in for a feature that needs the paid plan, such as Prompt Explorer
 * and Prompt Research. A UX layer only: the server checks the plan before it
 * spends anything.
 */
export function PaidPlanGate({
  feature,
  description,
  features,
  alternative,
  children,
}: PaidPlanGateCopy & { children: ReactNode }) {
  const { t } = useI18n();
  const planStatus = useHostedPlanGate();
  if (planStatus === "loading") return <SkeletonCard />;
  if (planStatus === "paid") return children;
  const basePlanName = getLocalizedPlanName(
    BASE_PLAN_OFFER.planId,
    BASE_PLAN_OFFER.name,
    t,
  );
  return (
    <div className="grid min-h-[calc(100dvh-8rem)] place-items-center">
      <GateCard
        className="max-w-3xl"
        title={t("billing.paidGate.unlockTitle", { feature })}
        description={
          <>
            <p className="max-w-xl">{description}</p>
            <p className="max-w-xl">
              {t("billing.paidGate.planRequirement", {
                plan: basePlanName,
                price: BASE_PLAN_OFFER.priceUsd,
                credits: BASE_PLAN_OFFER.monthlyCreditsUsd,
              })}
            </p>
          </>
        }
        actions={
          <>
            <Button
              size="lg"
              nativeButton={false}
              render={<Link to={SUBSCRIBE_ROUTE} search={{ upgrade: true }} />}
            >
              {t("billing.paidGate.viewPlan")}
            </Button>
            {alternative}
          </>
        }
        features={features}
      />
    </div>
  );
}
