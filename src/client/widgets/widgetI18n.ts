import {
  applyDocumentLocale,
  getLocale,
  registerMessages,
} from "@/client/i18n/core";
import { widgetsEn } from "@/client/i18n/messages/en/widgets";
import { widgetsZhCn } from "@/client/i18n/messages/zh-CN/widgets";

/**
 * Registers only the compact EN + ZH widget subset into core.ts so the
 * single-file IIFE widget bundle stays small with synchronous static imports.
 */
export function initWidgetI18n() {
  registerMessages("en", widgetsEn);
  registerMessages("zh-CN", widgetsZhCn);
  const locale = getLocale();
  applyDocumentLocale(locale);
  return locale;
}
