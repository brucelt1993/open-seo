import type { TranslationKey } from "../../types";
import { authZhCn } from "./auth";
import { billingZhCn } from "./billing";
import { commonZhCn } from "./common";
import { errorsZhCn } from "./errors";
import { navZhCn } from "./nav";
import { onboardingZhCn } from "./onboarding";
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
};
