import { authEn } from "./auth";
import { billingEn } from "./billing";
import { commonEn } from "./common";
import { errorsEn } from "./errors";
import { navEn } from "./nav";
import { onboardingEn } from "./onboarding";
import { settingsEn } from "./settings";
import { widgetsEn } from "./widgets";

export const enMessages = {
  ...commonEn,
  ...navEn,
  ...errorsEn,
  ...widgetsEn,
  ...authEn,
  ...onboardingEn,
  ...settingsEn,
  ...billingEn,
} as const;

export type EnMessages = typeof enMessages;
