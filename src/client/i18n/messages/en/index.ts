import { commonEn } from "./common";
import { errorsEn } from "./errors";
import { navEn } from "./nav";
import { widgetsEn } from "./widgets";

export const enMessages = {
  ...commonEn,
  ...navEn,
  ...errorsEn,
  ...widgetsEn,
} as const;

export type EnMessages = typeof enMessages;
