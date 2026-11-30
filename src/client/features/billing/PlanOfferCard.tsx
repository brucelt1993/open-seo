import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "cn";
import { getLocalizedPlanName } from "@/client/features/billing/billingPlanDisplay";
import type { PlanOffer } from "@/client/features/billing/plan-offers";
import { Card, CardContent } from "@/client/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { RichText, useI18n } from "@/client/i18n";
import { SUPPORT_EMAIL } from "@/client/lib/support";

// Shared card for the full-page checkout screens (/subscribe). Callers
// pass the CTA and any extra notes as children.
export function PlanOfferCard({
  offer,
  description,
  priceUsd = offer.priceUsd,
  period = "month",
  features,
  highlighted = false,
  children,
}: {
  offer: PlanOffer;
  description?: string;
  priceUsd?: number;
  period?: "month" | "year";
  features: string[];
  highlighted?: boolean;
  children: ReactNode;
}) {
  const { t, formatNumber } = useI18n();
  const planName = getLocalizedPlanName(offer.planId, offer.name, t);
  const periodLabel = t(
    period === "year"
      ? "billing.plans.period.year"
      : "billing.plans.period.month",
  );

  return (
    <Card
      size="lg"
      className={cn(highlighted && "border-primary ring-1 ring-primary")}
    >
      <CardContent className="flex flex-1 flex-col gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold">{planName}</h2>
            {description ? (
              <p className="text-sm text-muted-foreground">{description}</p>
            ) : null}
          </div>
          {/* The credits are what sets the plans apart, so they sit with
              the price instead of at the end of the list. */}
          <div className="space-y-1">
            <p className="flex items-baseline gap-1">
              <span className="text-3xl font-semibold tracking-tight tabular-nums">
                ${formatNumber(priceUsd)}
              </span>
              <span className="text-sm text-muted-foreground">
                /{periodLabel}
              </span>
            </p>
            <p className="text-sm text-muted-foreground">
              {t("billing.plans.monthlyCredits", {
                amount: offer.monthlyCreditsUsd.toFixed(2),
              })}
            </p>
          </div>
        </div>

        <ul className="flex-1 space-y-2.5">
          {features.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm">
              <Check
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
              />
              {item}
            </li>
          ))}
        </ul>

        {children}
      </CardContent>
    </Card>
  );
}

/** The one underline for the links and the tooltip under the plan cards. */
export const PLAN_FOOTER_LINK_CLASS =
  "underline underline-offset-2 transition-colors hover:text-foreground";

export function PlanGuarantee() {
  const { t } = useI18n();
  return (
    <p className="text-center text-xs text-muted-foreground">
      <RichText
        id="billing.plans.guarantee"
        components={{
          guarantee: (children) => (
            <Tooltip>
              <TooltipTrigger
                className={cn(PLAN_FOOTER_LINK_CLASS, "cursor-help")}
              >
                {children}
              </TooltipTrigger>
              <TooltipContent>
                {t("billing.plans.guaranteeTooltip", { email: SUPPORT_EMAIL })}
              </TooltipContent>
            </Tooltip>
          ),
        }}
      />
    </p>
  );
}
