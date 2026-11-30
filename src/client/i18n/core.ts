import * as React from "react";
import {
  formatCountryNameForLocale,
  formatDateForLocale,
  formatDateTimeForLocale,
  formatNumberForLocale,
  formatRelativeTimeForLocale,
} from "./format";
import {
  SUPPORTED_LOCALES,
  type AppLocale,
  type TranslationKey,
  type TranslationParamsArgs,
} from "./types";

export { SUPPORTED_LOCALES };

export const LOCALE_STORAGE_KEY = "openseo-locale";
const LOCALE_CHANGE_EVENT = "openseo-locale-change";

// Holds the user's pick for this page session when localStorage cannot store it.
let unsavedLocale: AppLocale | null = null;
let setLocaleSeq = 0;
let notifyingSubscribers = false;

const messageCatalogs: Record<
  AppLocale,
  Partial<Record<TranslationKey, string>>
> = {
  en: {},
  "zh-CN": {},
};

const loadedLocales = new Set<AppLocale>();
const settledLocales = new Set<AppLocale>();
const localeLoaders = new Map<
  AppLocale,
  () => Promise<Partial<Record<TranslationKey, string>>>
>();
const inflightLoads = new Map<AppLocale, Promise<boolean>>();
const subscribers = new Set<() => void>();

function isAppLocale(value: unknown): value is AppLocale {
  return value === "en" || value === "zh-CN";
}

export function resolveBrowserLocale(languages?: readonly string[]): AppLocale {
  const candidates =
    languages ??
    (typeof navigator !== "undefined"
      ? navigator.languages.length > 0
        ? navigator.languages
        : navigator.language
          ? [navigator.language]
          : []
      : []);

  for (const rawTag of candidates) {
    const tag = rawTag.trim();
    if (/^zh(?:-|$)/i.test(tag)) return "zh-CN";
    if (/^en(?:-|$)/i.test(tag)) return "en";
  }
  return "en";
}

function readStoredLocale(): AppLocale | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (unsavedLocale) {
    return unsavedLocale;
  }
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isAppLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

function writeStoredLocale(locale: AppLocale): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    unsavedLocale = null;
  } catch {
    unsavedLocale = locale;
  }
}

export function applyDocumentLocale(locale: AppLocale): void {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = locale;
  }
}

export function getLocale(): AppLocale {
  if (typeof window === "undefined") {
    return "en";
  }
  return readStoredLocale() ?? resolveBrowserLocale();
}

function isLocaleReady(locale: AppLocale): boolean {
  return (
    loadedLocales.has(locale) ||
    settledLocales.has(locale) ||
    !localeLoaders.has(locale)
  );
}

function notifyLocaleSubscribers(): void {
  notifyingSubscribers = true;
  try {
    for (const listener of subscribers) {
      listener();
    }
    if (
      typeof window !== "undefined" &&
      typeof window.dispatchEvent === "function" &&
      typeof Event === "function"
    ) {
      window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT));
    }
  } finally {
    notifyingSubscribers = false;
  }
}

function subscribeToLocale(onStoreChange: () => void): () => void {
  subscribers.add(onStoreChange);
  if (typeof window === "undefined") {
    return () => {
      subscribers.delete(onStoreChange);
    };
  }

  const hasWindowEvents = typeof window.addEventListener === "function";
  const handleLocaleChange = () => {
    if (!notifyingSubscribers) {
      onStoreChange();
    }
  };
  const handleStorage = (event: StorageEvent) => {
    if (event.key && event.key !== LOCALE_STORAGE_KEY) {
      return;
    }
    unsavedLocale = null;
    const next = getLocale();
    applyDocumentLocale(next);
    if (!loadedLocales.has(next) && localeLoaders.has(next)) {
      void ensureLocaleLoaded(next);
    }
    onStoreChange();
  };

  if (hasWindowEvents) {
    window.addEventListener(LOCALE_CHANGE_EVENT, handleLocaleChange);
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    subscribers.delete(onStoreChange);
    if (hasWindowEvents) {
      window.removeEventListener(LOCALE_CHANGE_EVENT, handleLocaleChange);
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getServerLocale(): AppLocale {
  return "en";
}

function getCurrentReadySnapshot(): boolean {
  return isLocaleReady(getLocale());
}

function getServerReadySnapshot(): boolean {
  return true;
}

export function registerMessages(
  locale: AppLocale,
  messages: Partial<Record<TranslationKey, string>>,
): void {
  Object.assign(messageCatalogs[locale], messages);
  loadedLocales.add(locale);
  settledLocales.add(locale);
  notifyLocaleSubscribers();
}

export function registerLocaleLoader(
  locale: AppLocale,
  loader: () => Promise<Partial<Record<TranslationKey, string>>>,
): void {
  if (localeLoaders.get(locale) === loader) {
    return;
  }
  localeLoaders.set(locale, loader);
  messageCatalogs[locale] = {};
  loadedLocales.delete(locale);
  settledLocales.delete(locale);
  inflightLoads.delete(locale);
  notifyLocaleSubscribers();
}

export async function ensureLocaleLoaded(locale: AppLocale): Promise<boolean> {
  if (loadedLocales.has(locale)) {
    return true;
  }
  const existing = inflightLoads.get(locale);
  if (existing) {
    return existing;
  }
  const loader = localeLoaders.get(locale);
  if (!loader) {
    return false;
  }

  const loadPromise = loader()
    .then((messages) => {
      // Only commit if the loader wasn't replaced while in flight.
      if (localeLoaders.get(locale) !== loader) {
        return false;
      }
      Object.assign(messageCatalogs[locale], messages);
      loadedLocales.add(locale);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      if (localeLoaders.get(locale) === loader) {
        settledLocales.add(locale);
        inflightLoads.delete(locale);
        notifyLocaleSubscribers();
      }
    });

  inflightLoads.set(locale, loadPromise);
  return loadPromise;
}

export async function setLocale(next: AppLocale): Promise<void> {
  const seq = ++setLocaleSeq;
  if (!loadedLocales.has(next) && localeLoaders.has(next)) {
    await ensureLocaleLoaded(next);
  }
  if (seq !== setLocaleSeq) {
    return;
  }
  writeStoredLocale(next);
  applyDocumentLocale(next);
  notifyLocaleSubscribers();
}

export function useLocale(): {
  locale: AppLocale;
  setLocale: (next: AppLocale) => Promise<void>;
  isReady: boolean;
} {
  const locale = React.useSyncExternalStore(
    subscribeToLocale,
    getLocale,
    getServerLocale,
  );
  const isReady = React.useSyncExternalStore(
    subscribeToLocale,
    getCurrentReadySnapshot,
    getServerReadySnapshot,
  );

  React.useEffect(() => {
    applyDocumentLocale(locale);
  }, [locale]);

  return { locale, setLocale, isReady };
}

export function isTranslationKey(key: string): key is TranslationKey {
  return Object.hasOwn(messageCatalogs.en, key);
}

export function resolveTemplateForLocale(
  locale: AppLocale,
  key: TranslationKey,
): string {
  const localized = messageCatalogs[locale][key];
  if (localized !== undefined) {
    return localized;
  }
  const english = messageCatalogs.en[key];
  if (english !== undefined) {
    return english;
  }
  return key;
}

export function resolveTemplate(key: TranslationKey): string {
  return resolveTemplateForLocale(getLocale(), key);
}

export function interpolateTemplate(
  template: string,
  params?: Readonly<Record<string, unknown>>,
): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) => {
    if (!Object.hasOwn(params, name)) {
      return match;
    }
    const value = params[name];
    return typeof value === "string" || typeof value === "number"
      ? String(value)
      : match;
  });
}

function translateForLocale<K extends TranslationKey>(
  locale: AppLocale,
  key: K,
  ...args: TranslationParamsArgs<K>
): string {
  const params: Readonly<Record<string, unknown>> | undefined = args[0];
  return interpolateTemplate(resolveTemplateForLocale(locale, key), params);
}

export function tSync<K extends TranslationKey>(
  key: K,
  ...args: TranslationParamsArgs<K>
): string {
  return translateForLocale(getLocale(), key, ...args);
}

export function pluralKey<
  One extends TranslationKey,
  Other extends TranslationKey,
>(count: number, one: One, other: Other): One | Other {
  return count === 1 ? one : other;
}

export function formatNumber(
  value: number,
  options?: Intl.NumberFormatOptions,
  locale: AppLocale = getLocale(),
): string {
  return formatNumberForLocale(value, locale, options);
}

export function formatDate(
  value: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
  locale: AppLocale = getLocale(),
): string {
  return formatDateForLocale(value, locale, options);
}

export function formatDateTime(
  value: Date | string | number,
  options?: Intl.DateTimeFormatOptions,
  locale: AppLocale = getLocale(),
): string {
  return formatDateTimeForLocale(value, locale, options);
}

function resolveJustNowLabel(locale: AppLocale): string | undefined {
  return (
    messageCatalogs[locale]["common.time.justNow"] ??
    (locale === "en" ? messageCatalogs.en["common.time.justNow"] : undefined)
  );
}

export function formatRelativeTime(
  value: Date | string | number,
  locale: AppLocale = getLocale(),
): string {
  return formatRelativeTimeForLocale(
    value,
    locale,
    resolveJustNowLabel(locale),
  );
}

export function formatCountryName(
  countryCode: string,
  locale: AppLocale = getLocale(),
): string {
  return formatCountryNameForLocale(countryCode, locale);
}

export function useI18n() {
  const { locale, setLocale: updateLocale } = useLocale();

  return React.useMemo(
    () => ({
      locale,
      setLocale: updateLocale,
      t: (<K extends TranslationKey>(
        key: K,
        ...args: TranslationParamsArgs<K>
      ) => translateForLocale(locale, key, ...args)) satisfies typeof tSync,
      formatNumber: (value: number, options?: Intl.NumberFormatOptions) =>
        formatNumberForLocale(value, locale, options),
      formatDate: (
        value: Date | string | number,
        options?: Intl.DateTimeFormatOptions,
      ) => formatDateForLocale(value, locale, options),
      formatDateTime: (
        value: Date | string | number,
        options?: Intl.DateTimeFormatOptions,
      ) => formatDateTimeForLocale(value, locale, options),
      formatRelativeTime: (value: Date | string | number) =>
        formatRelativeTimeForLocale(value, locale, resolveJustNowLabel(locale)),
      formatCountryName: (countryCode: string) =>
        formatCountryNameForLocale(countryCode, locale),
    }),
    [locale, updateLocale],
  );
}

export const localeInitScript = `(() => {
  try {
    var l = null;
    try {
      var s = window.localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)});
      if (s === "en" || s === "zh-CN") l = s;
    } catch {}
    if (!l) {
      var langs = navigator.languages && navigator.languages.length ? navigator.languages : (navigator.language ? [navigator.language] : []);
      for (var i = 0; i < langs.length; i++) {
        var t = String(langs[i]).trim();
        if (/^zh(?:-|$)/i.test(t)) { l = "zh-CN"; break; }
        if (/^en(?:-|$)/i.test(t)) { l = "en"; break; }
      }
    }
    document.documentElement.lang = l || "en";
  } catch {
    document.documentElement.lang = "en";
  }
})();`;
