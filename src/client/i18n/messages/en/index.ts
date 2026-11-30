import { authEn } from "./auth";
import { backlinksEn } from "./backlinks";
import { billingEn } from "./billing";
import { commonEn } from "./common";
import { dashboardEn } from "./dashboard";
import { domainEn } from "./domain";
import { errorsEn } from "./errors";
import { helpEn } from "./help";
import { integrationsEn } from "./integrations";
import { keywordsEn } from "./keywords";
import { navEn } from "./nav";
import { onboardingEn } from "./onboarding";
import { projectsEn } from "./projects";
import { savedKeywordsEn } from "./savedKeywords";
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
  ...projectsEn,
  ...integrationsEn,
  ...helpEn,
  ...dashboardEn,
  ...keywordsEn,
  ...savedKeywordsEn,
  ...domainEn,
  ...backlinksEn,
} as const;

export type EnMessages = typeof enMessages;
