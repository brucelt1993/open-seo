import { aiSearchEn } from "./aiSearch";
import { aiVisibilityEn } from "./aiVisibility";
import { aiVisibilitySetupEn } from "./aiVisibilitySetup";
import { auditEn } from "./audit";
import { auditIssuesEn } from "./auditIssues";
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
import { localSeoEn } from "./localSeo";
import { navEn } from "./nav";
import { onboardingEn } from "./onboarding";
import { projectsEn } from "./projects";
import { rankTrackingEn } from "./rankTracking";
import { reportsEn } from "./reports";
import { samEn } from "./sam";
import { savedKeywordsEn } from "./savedKeywords";
import { searchPerformanceEn } from "./searchPerformance";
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
  ...rankTrackingEn,
  ...localSeoEn,
  ...searchPerformanceEn,
  ...auditEn,
  ...auditIssuesEn,
  ...aiVisibilityEn,
  ...aiVisibilitySetupEn,
  ...aiSearchEn,
  ...reportsEn,
  ...samEn,
} as const;

export type EnMessages = typeof enMessages;
