import type { TranslationKey } from "../../types";
import { commonZhCn } from "./common";
import { errorsZhCn } from "./errors";
import { navZhCn } from "./nav";
import { widgetsZhCn } from "./widgets";

export const zhCnMessages: Record<TranslationKey, string> = {
  ...commonZhCn,
  ...navZhCn,
  ...errorsZhCn,
  ...widgetsZhCn,
};
