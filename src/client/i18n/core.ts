import * as React from "react";
import {
  formatCountryNameForLocale,
  formatDateForLocale,
  formatDateTimeForLocale,
  formatLanguageNameForLocale,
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
let attachedWindow: typeof window | null = null;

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
const pendingLoadNotifications = new Set<AppLocale>();
const subscribers = new Set<() => void>();

function isAppLocale(value: unknown): value is AppLocale {
  return value === "en" || value === "zh-CN";
}

function readNavigatorLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  const list: readonly string[] | undefined = navigator.languages;
  if (list?.length) return list;
  return navigator.language ? [navigator.language] : [];
}

export function resolveBrowserLocale(languages?: readonly string[]): AppLocale {
  const candidates = languages ?? readNavigatorLanguages();

  for (const rawTag of candidates) {
    const tag = rawTag.trim();
    if (/^zh(?:-|$)/i.test(tag)) return "zh-CN";
    if (/^en(?:-|$)/i.test(tag)) return "en";
  }
  return "en";
}

function readStoredLocale(): AppLocale | null {
  if (typeof window === "undefined") return null;
  if (unsavedLocale) return unsavedLocale;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isAppLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

function writeStoredLocale(locale: AppLocale): void {
  if (typeof window === "undefined") return;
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
  if (typeof window === "undefined") return "en";
  return readStoredLocale() ?? resolveBrowserLocale();
}

function isLocaleReady(locale: AppLocale): boolean {
  return (
    loadedLocales.has(locale) ||
    settledLocales.has(locale) ||
    !localeLoaders.has(locale)
  );
}

function notifySubscribers(): void {
  for (const listener of subscribers) listener();
}

function notifyLocaleSubscribers(): void {
  notifyingSubscribers = true;
  try {
    notifySubscribers();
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

function handleWindowLocaleChange(): void {
  if (notifyingSubscribers) return;
  applyDocumentLocale(getLocale());
  notifySubscribers();
}

async function syncLocaleFromStorage(): Promise<void> {
  const seq = ++setLocaleSeq;
  unsavedLocale = null;
  const next = getLocale();
  if (!loadedLocales.has(next) && localeLoaders.has(next)) {
    await loadLocale(next, false);
  }
  if (seq !== setLocaleSeq) return;
  applyDocumentLocale(next);
  notifySubscribers();
}

function handleWindowStorage(event: StorageEvent): void {
  if (event.key && event.key !== LOCALE_STORAGE_KEY) return;
  void syncLocaleFromStorage();
}

function attachWindowListeners(): void {
  if (
    attachedWindow ||
    typeof window === "undefined" ||
    typeof window.addEventListener !== "function"
  ) {
    return;
  }
  window.addEventListener(LOCALE_CHANGE_EVENT, handleWindowLocaleChange);
  window.addEventListener("storage", handleWindowStorage);
  attachedWindow = window;
}

function detachWindowListeners(): void {
  if (!attachedWindow) return;
  if (typeof attachedWindow.removeEventListener === "function") {
    attachedWindow.removeEventListener(
      LOCALE_CHANGE_EVENT,
      handleWindowLocaleChange,
    );
    attachedWindow.removeEventListener("storage", handleWindowStorage);
  }
  attachedWindow = null;
}

function subscribeToLocale(onStoreChange: () => void): () => void {
  const wasEmpty = subscribers.size === 0;
  subscribers.add(onStoreChange);
  if (wasEmpty) attachWindowListeners();

  return () => {
    subscribers.delete(onStoreChange);
    if (subscribers.size === 0) detachWindowListeners();
  };
}

const getServerLocale = (): AppLocale => "en";
const getCurrentReadySnapshot = (): boolean => isLocaleReady(getLocale());
const getServerReadySnapshot = (): boolean => true;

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
  if (localeLoaders.get(locale) === loader) return;
  localeLoaders.set(locale, loader);
  messageCatalogs[locale] = {};
  loadedLocales.delete(locale);
  settledLocales.delete(locale);
  inflightLoads.delete(locale);
  pendingLoadNotifications.delete(locale);
  notifyLocaleSubscribers();
}

async function loadLocale(
  locale: AppLocale,
  notifyOnSettle: boolean,
): Promise<boolean> {
  if (loadedLocales.has(locale)) return true;
  if (notifyOnSettle) {
    pendingLoadNotifications.add(locale);
  }
  const existing = inflightLoads.get(locale);
  if (existing) return existing;
  const loader = localeLoaders.get(locale);
  if (!loader) {
    pendingLoadNotifications.delete(locale);
    return false;
  }

  const loadPromise = loader()
    .then((messages) => {
      // Only commit if the loader wasn't replaced while in flight.
      if (localeLoaders.get(locale) !== loader) return false;
      Object.assign(messageCatalogs[locale], messages);
      loadedLocales.add(locale);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      if (localeLoaders.get(locale) === loader) {
        settledLocales.add(locale);
        inflightLoads.delete(locale);
        if (pendingLoadNotifications.delete(locale)) {
          notifyLocaleSubscribers();
        }
      }
    });

  inflightLoads.set(locale, loadPromise);
  return loadPromise;
}

export function ensureLocaleLoaded(locale: AppLocale): Promise<boolean> {
  return loadLocale(locale, true);
}

export async function setLocale(next: AppLocale): Promise<void> {
  const seq = ++setLocaleSeq;
  if (!loadedLocales.has(next) && localeLoaders.has(next)) {
    await loadLocale(next, false);
  }
  if (seq !== setLocaleSeq) return;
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

  return { locale, setLocale, isReady };
}

export function isTranslationKey(key: string): key is TranslationKey {
  return Object.hasOwn(messageCatalogs.en, key);
}

export function resolveTemplateForLocale(
  locale: AppLocale,
  key: TranslationKey,
): string {
  return messageCatalogs[locale][key] ?? messageCatalogs.en[key] ?? key;
}

export function resolveTemplate(key: TranslationKey): string {
  return resolveTemplateForLocale(getLocale(), key);
}

export function interpolateTemplate(
  template: string,
  params?: Readonly<Record<string, unknown>>,
): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) => {
    if (!Object.hasOwn(params, name)) return match;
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
  return messageCatalogs[locale]["common.time.justNow"];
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

export function formatLanguageName(
  languageCode: string,
  locale: AppLocale = getLocale(),
  fallbackLabel?: string,
): string {
  return formatLanguageNameForLocale(languageCode, locale, fallbackLabel);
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
      formatNumber: (v: number, opts?: Intl.NumberFormatOptions) =>
        formatNumber(v, opts, locale),
      formatDate: (
        v: Date | string | number,
        opts?: Intl.DateTimeFormatOptions,
      ) => formatDate(v, opts, locale),
      formatDateTime: (
        v: Date | string | number,
        opts?: Intl.DateTimeFormatOptions,
      ) => formatDateTime(v, opts, locale),
      formatRelativeTime: (v: Date | string | number) =>
        formatRelativeTime(v, locale),
      formatCountryName: (code: string) => formatCountryName(code, locale),
      formatLanguageName: (code: string, fallbackLabel?: string) =>
        formatLanguageName(code, locale, fallbackLabel),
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
