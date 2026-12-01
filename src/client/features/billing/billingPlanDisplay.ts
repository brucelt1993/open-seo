import type { Tier } from "@/client/features/billing/subscribe-tiers";
import type { TranslationKey, useI18n } from "@/client/i18n";
import {
  AUTUMN_AGENCY_ANNUAL_PLAN_ID,
  AUTUMN_AGENCY_PLAN_ID,
  AUTUMN_PAID_ANNUAL_PLAN_ID,
  AUTUMN_PAID_PLAN_ID,
  AUTUMN_PRO_ANNUAL_PLAN_ID,
  AUTUMN_PRO_PLAN_ID,
} from "@/shared/billing";

type TranslateFn = ReturnType<typeof useI18n>["t"];

const PLAN_NAME_KEYS = {
  [AUTUMN_PAID_PLAN_ID]: "billing.plans.base.name",
  [AUTUMN_PAID_ANNUAL_PLAN_ID]: "billing.plans.base.name",
  [AUTUMN_PRO_PLAN_ID]: "billing.plans.pro.name",
  [AUTUMN_PRO_ANNUAL_PLAN_ID]: "billing.plans.pro.name",
  [AUTUMN_AGENCY_PLAN_ID]: "billing.plans.agency.name",
  [AUTUMN_AGENCY_ANNUAL_PLAN_ID]: "billing.plans.agency.name",
} as const satisfies Record<string, TranslationKey>;

function isKnownPlanId(planId: string): planId is keyof typeof PLAN_NAME_KEYS {
  return Object.hasOwn(PLAN_NAME_KEYS, planId);
}

export const TIER_COPY_KEYS = {
  base: {
    descriptionKey: "billing.plans.base.description",
    featureKeys: [
      "billing.plans.base.features.seo",
      "billing.plans.base.features.ai",
      "billing.plans.base.features.agents",
      "billing.plans.base.features.gsc",
    ],
  },
  pro: {
    descriptionKey: "billing.plans.pro.description",
    featureKeys: [
      "billing.plans.pro.features.base",
      "billing.plans.pro.features.bonus",
      "billing.plans.pro.features.support",
    ],
  },
  agency: {
    descriptionKey: "billing.plans.agency.description",
    featureKeys: [
      "billing.plans.agency.features.pro",
      "billing.plans.agency.features.bonus",
      "billing.plans.agency.features.slack",
      "billing.plans.agency.features.enablement",
    ],
  },
} as const satisfies Record<
  Tier,
  {
    readonly descriptionKey: TranslationKey;
    readonly featureKeys: readonly TranslationKey[];
  }
>;

export function getLocalizedPlanName(
  planId: string | null | undefined,
  fallbackName: string | null | undefined,
  t: TranslateFn,
): string {
  if (planId && isKnownPlanId(planId)) {
    return t(PLAN_NAME_KEYS[planId]);
  }
  return fallbackName ?? "";
}
