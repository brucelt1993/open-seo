import type { AppLocale } from "./types";

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60 * 1000],
  ["month", 30 * 24 * 60 * 60 * 1000],
  ["day", 24 * 60 * 60 * 1000],
  ["hour", 60 * 60 * 1000],
  ["minute", 60 * 1000],
];

const DEFAULT_DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
};

const defaultNumberFormatters = new Map<AppLocale, Intl.NumberFormat>();
const relativeTimeFormatters = new Map<AppLocale, Intl.RelativeTimeFormat>();
const regionDisplayNames = new Map<AppLocale, Intl.DisplayNames>();
const languageDisplayNames = new Map<AppLocale, Intl.DisplayNames>();

function toDate(value: Date | string | number): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatNumberForLocale(
  value: number,
  locale: AppLocale,
  options?: Intl.NumberFormatOptions,
): string {
  if (!options) {
    let formatter = defaultNumberFormatters.get(locale);
    if (!formatter) {
      formatter = new Intl.NumberFormat(locale);
      defaultNumberFormatters.set(locale, formatter);
    }
    return formatter.format(value);
  }
  return new Intl.NumberFormat(locale, options).format(value);
}

export function formatDateForLocale(
  value: Date | string | number,
  locale: AppLocale,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = toDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat(locale, options).format(date);
}

export function formatDateTimeForLocale(
  value: Date | string | number,
  locale: AppLocale,
  options?: Intl.DateTimeFormatOptions,
): string {
  const date = toDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat(
    locale,
    options ?? DEFAULT_DATE_TIME_OPTIONS,
  ).format(date);
}

export function formatRelativeTimeForLocale(
  value: Date | string | number,
  locale: AppLocale,
  justNowLabel?: string,
): string {
  const date = toDate(value);
  if (!date) return "";
  const diff = date.getTime() - Date.now();
  const absolute = Math.abs(diff);

  let formatter = relativeTimeFormatters.get(locale);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    relativeTimeFormatters.set(locale, formatter);
  }

  for (const [unit, ms] of RELATIVE_UNITS) {
    if (absolute >= ms) {
      return formatter.format(Math.round(diff / ms), unit);
    }
  }

  return justNowLabel ?? (locale === "zh-CN" ? "刚刚" : "just now");
}

export function formatCountryNameForLocale(
  countryCode: string,
  locale: AppLocale,
): string {
  const normalized = countryCode.trim().toUpperCase();
  if (!normalized) return "";
  try {
    let displayNames = regionDisplayNames.get(locale);
    if (!displayNames) {
      displayNames = new Intl.DisplayNames([locale], { type: "region" });
      regionDisplayNames.set(locale, displayNames);
    }
    return displayNames.of(normalized) ?? countryCode;
  } catch {
    return countryCode;
  }
}

export function formatLanguageNameForLocale(
  languageCode: string,
  locale: AppLocale,
  fallbackLabel?: string,
): string {
  const normalized = languageCode.trim();
  if (!normalized) return fallbackLabel ?? "";
  try {
    let displayNames = languageDisplayNames.get(locale);
    if (!displayNames) {
      displayNames = new Intl.DisplayNames([locale], { type: "language" });
      languageDisplayNames.set(locale, displayNames);
    }
    const formatted = displayNames.of(normalized);
    if (!formatted || formatted.toLowerCase() === normalized.toLowerCase()) {
      return fallbackLabel ?? languageCode;
    }
    return formatted;
  } catch {
    return fallbackLabel ?? languageCode;
  }
}
