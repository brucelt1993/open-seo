import { Link } from "@tanstack/react-router";
import { Button } from "@/client/components/ui/button";
import type { PlanOffer } from "@/client/features/billing/plan-offers";
import { useI18n } from "@/client/i18n";
import { SUPPORT_EMAIL } from "@/client/lib/support";
import {
  canUpgradePlan,
  isMonthlyPlan,
  SUBSCRIBE_ROUTE,
} from "@/shared/billing";

/** Opens the plan picker from Billing. Yearly plans and plans granted by
 *  hand change by email, so they get no button. */
export function ChangePlanButton({ planId }: { planId: string | null }) {
  const { t } = useI18n();
  if (!isMonthlyPlan(planId)) return null;
  return (
    <Button
      variant="outline"
      size="sm"
      nativeButton={false}
      render={<Link to={SUBSCRIBE_ROUTE} search={{ upgrade: true }} />}
    >
      {t("billing.planChange.changePlan")}
    </Button>
  );
}

/** A plan card's button for a paying customer: they move up in the app, and
 *  down or to a yearly plan through support (see canUpgradePlan). */
export function PlanChangeAction({
  offer,
  currentPlanId,
  highlighted,
  yearly,
  onUpgrade,
  onSwitchToYearly,
}: {
  offer: PlanOffer;
  currentPlanId: string | null;
  highlighted: boolean;
  /** The card shows the plan's yearly price. */
  yearly: boolean;
  onUpgrade: () => void;
  onSwitchToYearly: () => void;
}) {
  const { t } = useI18n();
  if (yearly) {
    return (
      <Button
        className="w-full"
        variant={highlighted ? "default" : "outline"}
        onClick={onSwitchToYearly}
      >
        {t("billing.planChange.switchToYearly")}
      </Button>
    );
  }
  if (offer.planId === currentPlanId) {
    return (
      <Button className="w-full" variant="outline" disabled>
        {t("billing.planChange.currentPlan")}
      </Button>
    );
  }
  if (canUpgradePlan(currentPlanId, offer.planId)) {
    return (
      <Button
        className="w-full"
        variant={highlighted ? "default" : "outline"}
        onClick={onUpgrade}
      >
        {t("billing.planChange.upgrade")}
      </Button>
    );
  }
  return (
    <Button
      className="w-full"
      variant="outline"
      nativeButton={false}
      render={
        <a
          href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
            `Switch to the ${offer.name}`,
          )}`}
        />
      }
    >
      {t("billing.planChange.emailToSwitch")}
    </Button>
  );
}
