import { z } from "zod";
import type { useI18n } from "@/client/i18n";
import {
  HOSTED_PASSWORD_MAX_LENGTH,
  HOSTED_PASSWORD_MIN_LENGTH,
} from "@/lib/auth-options";

export function createPasswordSchema(t: ReturnType<typeof useI18n>["t"]) {
  return z
    .string()
    .min(
      HOSTED_PASSWORD_MIN_LENGTH,
      t("auth.validation.passwordMin", { min: HOSTED_PASSWORD_MIN_LENGTH }),
    )
    .max(
      HOSTED_PASSWORD_MAX_LENGTH,
      t("auth.validation.passwordMax", { max: HOSTED_PASSWORD_MAX_LENGTH }),
    );
}
