import { sortBy } from "remeda";
import {
  formatNumber as formatLocaleNumber,
  type AppLocale,
} from "@/client/i18n";
import type { MonthlySearch } from "@/types/keywords";

export { LOCATIONS } from "./locations";

/** The most recent 12 months of a trend, oldest first. */
export function lastTwelveMonths(trend: MonthlySearch[]): MonthlySearch[] {
  return sortBy(trend, (item) => item.year * 100 + item.month).slice(-12);
}

export function parseTerms(value: string): string[] {
  return value
    .toLowerCase()
    .split(/[,+]/)
    .map((term) => term.trim())
    .filter(Boolean);
}

export function formatNumber(
  value: number | null | undefined,
  locale?: AppLocale,
): string {
  if (value == null) return "-";
  return formatLocaleNumber(value, undefined, locale);
}

export function formatCompactNumber(value: number | null | undefined): string {
  if (value == null) return "-";
  return formatLocaleNumber(value, {
    notation: "compact",
    maximumFractionDigits: 1,
  });
}
