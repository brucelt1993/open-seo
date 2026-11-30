import type { TranslationKey } from "../../types";
import { aiSearchZhCn } from "./aiSearch";
import { aiVisibilityZhCn } from "./aiVisibility";
import { aiVisibilitySetupZhCn } from "./aiVisibilitySetup";
import { auditZhCn } from "./audit";
import { auditIssuesZhCn } from "./auditIssues";
import { authZhCn } from "./auth";
import { backlinksZhCn } from "./backlinks";
import { billingZhCn } from "./billing";
import { commonZhCn } from "./common";
import { dashboardZhCn } from "./dashboard";
import { domainZhCn } from "./domain";
import { errorsZhCn } from "./errors";
import { helpZhCn } from "./help";
import { integrationsZhCn } from "./integrations";
import { keywordsZhCn } from "./keywords";
import { localSeoZhCn } from "./localSeo";
import { navZhCn } from "./nav";
import { onboardingZhCn } from "./onboarding";
import { projectsZhCn } from "./projects";
import { rankTrackingZhCn } from "./rankTracking";
import { reportsZhCn } from "./reports";
import { samZhCn } from "./sam";
import { savedKeywordsZhCn } from "./savedKeywords";
import { searchPerformanceZhCn } from "./searchPerformance";
import { settingsZhCn } from "./settings";
import { widgetsZhCn } from "./widgets";

export const zhCnMessages: Record<TranslationKey, string> = {
  ...commonZhCn,
  ...navZhCn,
  ...errorsZhCn,
  ...widgetsZhCn,
  ...authZhCn,
  ...onboardingZhCn,
  ...settingsZhCn,
  ...billingZhCn,
  ...projectsZhCn,
  ...integrationsZhCn,
  ...helpZhCn,
  ...dashboardZhCn,
  ...keywordsZhCn,
  ...savedKeywordsZhCn,
  ...domainZhCn,
  ...backlinksZhCn,
  ...rankTrackingZhCn,
  ...localSeoZhCn,
  ...searchPerformanceZhCn,
  ...auditZhCn,
  ...auditIssuesZhCn,
  ...aiVisibilityZhCn,
  ...aiVisibilitySetupZhCn,
  ...aiSearchZhCn,
  ...reportsZhCn,
  ...samZhCn,
};
