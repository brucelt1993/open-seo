import {
  AGENCY_PLAN_OFFER,
  BASE_PLAN_OFFER,
  PRO_PLAN_OFFER,
  type PlanOffer,
} from "@/client/features/billing/plan-offers";
import {
  AUTUMN_AGENCY_ANNUAL_PLAN_ID,
  AUTUMN_PAID_ANNUAL_PLAN_ID,
  AUTUMN_PRO_ANNUAL_PLAN_ID,
  type CheckoutPlanId,
} from "@/shared/billing";

// The tiers on openseo.so/pricing. Its "Get started" links highlight one with
// ?plan=. Each tier's yearly plan costs ten months and grants the same monthly
// credits. Localized descriptions and features live in TIER_COPY_KEYS.
export const TIERS = {
  base: {
    offer: BASE_PLAN_OFFER,
    annual: { planId: AUTUMN_PAID_ANNUAL_PLAN_ID, priceUsd: 100 },
  },
  pro: {
    offer: PRO_PLAN_OFFER,
    annual: { planId: AUTUMN_PRO_ANNUAL_PLAN_ID, priceUsd: 300 },
  },
  agency: {
    offer: AGENCY_PLAN_OFFER,
    annual: { planId: AUTUMN_AGENCY_ANNUAL_PLAN_ID, priceUsd: 1000 },
  },
} satisfies Record<
  string,
  {
    offer: PlanOffer;
    annual: { planId: CheckoutPlanId; priceUsd: number };
  }
>;
export type Tier = keyof typeof TIERS;

export function isTier(value: unknown): value is Tier {
  return typeof value === "string" && Object.hasOwn(TIERS, value);
}
