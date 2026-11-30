import {
  formatCountryName as formatLocaleCountryName,
  formatLanguageName as formatLocaleLanguageName,
  formatNumber as formatLocaleNumber,
  getLocale,
  tSync,
  type AppLocale,
} from "@/client/i18n";
import { LOCATIONS } from "@/client/features/keywords/locations";
import {
  formatLocationLabel,
  getIsoCountryCode,
  SERP_LANGUAGE_OPTIONS,
} from "@/shared/keyword-locations";
import {
  BASE_KEYWORDS_PER_CONFIG,
  MAX_KEYWORDS_PER_CONFIG,
} from "@/shared/rank-tracking";
import type { RankTrackingConfig } from "@/types/schemas/rank-tracking";

// Mirrors PRO_KEYWORDS_PER_CONFIG in @/shared/rank-tracking without modifying shared/.
const PRO_KEYWORDS_PER_CONFIG = 2500;

export function formatRankTrackingDevices(
  devices: RankTrackingConfig["devices"],
  t: typeof tSync = tSync,
): string {
  if (devices === "both") return t("rankTracking.devices.both");
  return devices === "desktop"
    ? t("rankTracking.devices.desktop")
    : t("rankTracking.devices.mobile");
}

export function formatRankTrackingSchedule(
  interval: RankTrackingConfig["scheduleInterval"],
  t: typeof tSync = tSync,
): string {
  if (interval === "daily") return t("rankTracking.schedule.daily");
  if (interval === "weekly") return t("rankTracking.schedule.weekly");
  if (interval === "monthly") return t("rankTracking.schedule.monthly");
  return t("rankTracking.schedule.manual");
}

export function formatRankTrackingCountry(
  locationCode: number,
  locale: AppLocale = getLocale(),
  formatCountryName: (code: string) => string = (code) =>
    formatLocaleCountryName(code, locale),
): string {
  if (!LOCATIONS[locationCode]) {
    return locale === "en" ? "US" : formatCountryName("US");
  }
  return locale === "en"
    ? LOCATIONS[locationCode]
    : formatCountryName(getIsoCountryCode(locationCode));
}

export function formatRankTrackingLocation(
  locationCode: number,
  locationName?: string | null,
  locale: AppLocale = getLocale(),
  formatCountryName?: (code: string) => string,
): string {
  if (locationName) return formatLocationLabel(locationName, 2);
  return formatRankTrackingCountry(locationCode, locale, formatCountryName);
}

export function formatRankTrackingLanguage(
  languageCode: string,
  locale: AppLocale = getLocale(),
  formatLanguageName: (code: string, fallbackLabel?: string) => string = (
    code,
    fallbackLabel,
  ) => formatLocaleLanguageName(code, locale, fallbackLabel),
): string {
  const optionLabel = SERP_LANGUAGE_OPTIONS.find(
    (option) => option.code === languageCode,
  )?.label;
  return locale === "en"
    ? (optionLabel ?? languageCode)
    : formatLanguageName(languageCode, optionLabel);
}

export function formatKeywordLimitMessage(
  limit: number,
  t: typeof tSync = tSync,
  formatNumber: (value: number) => string = (value) =>
    formatLocaleNumber(value),
): string {
  if (limit <= BASE_KEYWORDS_PER_CONFIG) {
    return t("rankTracking.limit.proAndAgency", {
      limit: formatNumber(limit),
      proLimit: formatNumber(PRO_KEYWORDS_PER_CONFIG),
      agencyLimit: formatNumber(MAX_KEYWORDS_PER_CONFIG),
    });
  }
  if (limit < MAX_KEYWORDS_PER_CONFIG) {
    return t("rankTracking.limit.agency", {
      limit: formatNumber(limit),
      agencyLimit: formatNumber(MAX_KEYWORDS_PER_CONFIG),
    });
  }
  return t("rankTracking.limit.reached", {
    limit: formatNumber(limit),
  });
}
