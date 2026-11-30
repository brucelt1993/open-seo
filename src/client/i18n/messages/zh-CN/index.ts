import type { TranslationKey } from "../../types";
import { authZhCn } from "./auth";
import { billingZhCn } from "./billing";
import { commonZhCn } from "./common";
import { dashboardZhCn } from "./dashboard";
import { errorsZhCn } from "./errors";
import { helpZhCn } from "./help";
import { integrationsZhCn } from "./integrations";
import { keywordsZhCn } from "./keywords";
import { navZhCn } from "./nav";
import { onboardingZhCn } from "./onboarding";
import { projectsZhCn } from "./projects";
import { savedKeywordsZhCn } from "./savedKeywords";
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
};
