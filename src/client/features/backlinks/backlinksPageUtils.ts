import {
  formatDate,
  formatDateTime,
  formatNumber as formatLocaleNumber,
  tSync,
  type AppLocale,
  type TranslationKey,
} from "@/client/i18n";
import type { BacklinksTab } from "@/types/schemas/backlinks";
import type { BacklinksOverviewData } from "./backlinksPageTypes";

export const TAB_DESCRIPTION_KEYS = {
  backlinks: "backlinks.tabs.descriptions.backlinks",
  domains: "backlinks.tabs.descriptions.domains",
  pages: "backlinks.tabs.descriptions.pages",
} as const satisfies Record<BacklinksTab, TranslationKey>;

export function buildSummaryStats(
  data: BacklinksOverviewData | undefined,
  t: typeof tSync = tSync,
  locale?: AppLocale,
) {
  if (!data) return [];

  return [
    {
      label: t("backlinks.summary.backlinks.label"),
      value: formatNumber(data.summary.backlinks, locale),
      description: t("backlinks.summary.backlinks.description"),
    },
    {
      label: t("backlinks.summary.referringDomains.label"),
      value: formatNumber(data.summary.referringDomains, locale),
      description: t("backlinks.summary.referringDomains.description"),
    },
    {
      label: t("backlinks.summary.referringPages.label"),
      value: formatNumber(data.summary.referringPages, locale),
      description: t("backlinks.summary.referringPages.description"),
    },
    {
      label: t("backlinks.summary.rank.label"),
      value: formatNumber(data.summary.rank, locale),
      description: t("backlinks.summary.rank.description"),
    },
    {
      label: t("backlinks.summary.backlinksSpamScore.label"),
      value: formatDecimal(data.summary.backlinksSpamScore, locale),
      description: t("backlinks.summary.backlinksSpamScore.description"),
    },
    {
      label: t("backlinks.summary.brokenBacklinks.label"),
      value: formatNumber(data.summary.brokenBacklinks, locale),
      description: t("backlinks.summary.brokenBacklinks.description"),
    },
    {
      label: t("backlinks.summary.brokenPages.label"),
      value: formatNumber(data.summary.brokenPages, locale),
      description: t("backlinks.summary.brokenPages.description"),
    },
    {
      label: t("backlinks.summary.targetSpamScore.label"),
      value: formatDecimal(data.summary.targetSpamScore, locale),
      description: t("backlinks.summary.targetSpamScore.description"),
    },
  ];
}

export function formatNumber(
  value: number | null | undefined,
  locale?: AppLocale,
) {
  if (value == null) return "-";
  return formatLocaleNumber(Math.round(value), undefined, locale);
}

export function formatDecimal(
  value: number | null | undefined,
  locale?: AppLocale,
) {
  if (value == null) return "-";
  const digits = value >= 100 ? 0 : 1;
  return formatLocaleNumber(
    value,
    { minimumFractionDigits: digits, maximumFractionDigits: digits },
    locale,
  );
}

export function formatTooltipValue(value: unknown, locale?: AppLocale) {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "number") return formatNumber(value, locale);
  if (typeof value === "string") return value;
  return "-";
}

const DATE_ONLY = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/;

/**
 * A calendar date, read in the reader's own timezone.
 *
 * `new Date("2026-03-01")` is UTC midnight, and rendering that with
 * `toLocaleDateString` shows the day before anywhere west of UTC: the whole of
 * the Americas sees "Feb 28". These values are calendar dates rather than
 * instants — `normalizeHistoryDate` slices every history date to `YYYY-MM-DD`
 * before it reaches the client — so they are built as local dates. A value that
 * does carry a time is left to `Date` to parse, where the offset is real.
 */
function parseDisplayDate(value: string) {
  const dateOnly = DATE_ONLY.exec(value);
  if (!dateOnly) return new Date(value);
  const [, year, month, day] = dateOnly;
  return new Date(Number(year), Number(month) - 1, Number(day ?? "1"));
}

export function formatCompactDate(
  value: string | null | undefined,
  locale?: AppLocale,
) {
  if (!value) return "-";
  const parsed = parseDisplayDate(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return formatDate(
    parsed,
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
    locale,
  );
}

export function formatMonthLabel(value: string, locale?: AppLocale) {
  const parsed = parseDisplayDate(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return formatDate(
    parsed,
    {
      month: "short",
      year: "2-digit",
    },
    locale,
  );
}

export function formatRelativeTimestamp(
  value: string,
  locale?: AppLocale,
  recentlyLabel = tSync("backlinks.overview.recently"),
) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return recentlyLabel;
  return formatDateTime(
    parsed,
    {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    },
    locale,
  );
}

export function extractUrlPath(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.pathname + parsed.search + parsed.hash;
  } catch {
    return url;
  }
}

const ELLIPSIS = "...";

export function truncateMiddle(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  if (maxLength <= ELLIPSIS.length)
    return value.slice(0, Math.max(maxLength, 0));
  const sideLength = Math.floor((maxLength - ELLIPSIS.length) / 2);
  if (sideLength <= 0) {
    return `${value.slice(0, maxLength - ELLIPSIS.length)}${ELLIPSIS}`;
  }
  return `${value.slice(0, sideLength)}${ELLIPSIS}${value.slice(-sideLength)}`;
}
