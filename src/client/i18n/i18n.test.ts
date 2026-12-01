import vm from "node:vm";
import type * as ReactModule from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Match startGoogleLink.test.ts: renderToStaticMarkup invokes getServerSnapshot
// (which stays "en"/true for SSR safety), so read the live snapshot in Node tests.
const { capturedSubscribes } = vi.hoisted(() => ({
  capturedSubscribes: [] as Array<(onStoreChange: () => void) => () => void>,
}));

vi.mock("react", async () => {
  const actual = await vi.importActual<typeof ReactModule>("react");
  return {
    ...actual,
    useSyncExternalStore: (
      subscribe: (onStoreChange: () => void) => () => void,
      getSnapshot: () => unknown,
    ) => {
      capturedSubscribes.push(subscribe);
      return getSnapshot();
    },
  };
});

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  formatPageTitle,
  PAGE_TITLE_META_NAME,
  pageHead,
} from "@/client/lib/pageHead";
import { formatRelativeTime as formatSharedRelativeTime } from "@/client/lib/relative-time";
import { initAppI18n, LocaleGate } from "./app";
import {
  ensureLocaleLoaded,
  formatCountryName,
  formatDate,
  formatDateTime,
  formatLanguageName,
  formatNumber,
  formatRelativeTime,
  getLocale,
  isTranslationKey,
  LOCALE_STORAGE_KEY,
  localeInitScript,
  pluralKey,
  registerLocaleLoader,
  registerMessages,
  resolveBrowserLocale,
  RichText,
  setLocale,
  SUPPORTED_LOCALES,
  tSync,
  useI18n,
  useLocale,
} from "./index";
import { enMessages } from "./messages/en";
import { zhCnMessages } from "./messages/zh-CN";

const el = React.createElement;

function createMemoryStorage(shouldThrow = false) {
  const store = new Map<string, string>();
  const guard = () => {
    if (shouldThrow) throw new Error("storage blocked");
  };
  return {
    getItem: (key: string) => (guard(), store.get(key) ?? null),
    setItem: (k: string, v: string) => (guard(), void store.set(k, v)),
    removeItem: (key: string) => (guard(), void store.delete(key)),
    clear: () => store.clear(),
  };
}

function stubBrowserEnv({
  languages = ["en-US"],
  storage = createMemoryStorage(),
}: {
  languages?: readonly string[];
  storage?: ReturnType<typeof createMemoryStorage>;
} = {}) {
  const docElement = { lang: "en" };
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  const addEventListener = vi.fn((type: string, fn: (e: unknown) => void) => {
    const set = listeners.get(type) ?? new Set();
    set.add(fn);
    listeners.set(type, set);
  });
  const removeEventListener = vi.fn((type: string, fn: (e: unknown) => void) =>
    listeners.get(type)?.delete(fn),
  );
  const dispatchEvent = vi.fn((event: { type: string; key?: string }) => {
    for (const fn of listeners.get(event.type) ?? []) fn(event);
    return true;
  });

  vi.stubGlobal("navigator", { languages, language: languages[0] ?? "en-US" });
  vi.stubGlobal("document", { documentElement: docElement });
  vi.stubGlobal("window", {
    localStorage: storage,
    addEventListener,
    removeEventListener,
    dispatchEvent,
  });
  return {
    storage,
    docElement,
    addEventListener,
    removeEventListener,
    dispatchEvent,
  };
}

function runInitScript(
  storage: ReturnType<typeof createMemoryStorage>,
  languages: readonly string[],
): string {
  const { docElement } = stubBrowserEnv({ storage, languages });
  docElement.lang = "";
  vm.runInNewContext(localeInitScript, {
    window: { localStorage: storage },
    document: { documentElement: docElement },
    navigator: { languages, language: languages[0] ?? "en-US" },
  });
  return docElement.lang;
}

const renderHelpHint = () =>
  renderToStaticMarkup(
    el(RichText<"errors.dataforseo.helpHint">, {
      id: "errors.dataforseo.helpHint",
      components: {
        code: (c) => el("code", null, c),
        link: (c) => el("a", { href: "/help/dataforseo" }, c),
      },
    }),
  );

const renderLocaleGate = () =>
  renderToStaticMarkup(el(LocaleGate, null, el("span", null, "AppMounted")));

function captureStoreSubscribe(withI18n = false) {
  capturedSubscribes.length = 0;
  function Probe() {
    useLocale();
    if (withI18n) useI18n();
    return null;
  }
  renderToStaticMarkup(el(Probe));
  const subscribe = capturedSubscribes[0];
  expect(subscribe).toBeTypeOf("function");
  return subscribe;
}

function registerDeferredZhCn() {
  let resolve!: (messages: typeof zhCnMessages) => void;
  registerLocaleLoader("zh-CN", () => new Promise((r) => (resolve = r)));
  return () => resolve(zhCnMessages);
}

describe("client i18n runtime", () => {
  beforeEach(async () => {
    const { storage } = stubBrowserEnv();
    registerMessages("en", enMessages);
    registerLocaleLoader("zh-CN", async () => zhCnMessages);
    await setLocale("en");
    storage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("exposes supported locales and resolves browser preference in priority order", () => {
    expect(SUPPORTED_LOCALES).toEqual(["en", "zh-CN"]);
    expect(
      [["zh-CN"], ["zh-TW"], ["zh-Hans-SG"], ["fr", "zh-CN"]].map((l) =>
        resolveBrowserLocale(l),
      ),
    ).toEqual(["zh-CN", "zh-CN", "zh-CN", "zh-CN"]);
    expect(
      [["en-US", "zh-CN"], ["fr", "ja"], []].map((l) =>
        resolveBrowserLocale(l),
      ),
    ).toEqual(["en", "en", "en"]);
  });

  it("persists locale to localStorage and falls back to in-memory preference when localStorage throws", async () => {
    const working = createMemoryStorage();
    const { docElement } = stubBrowserEnv({ storage: working });

    await setLocale("zh-CN");
    expect(getLocale()).toBe("zh-CN");
    expect(working.getItem(LOCALE_STORAGE_KEY)).toBe("zh-CN");
    expect(docElement.lang).toBe("zh-CN");

    await setLocale("en");
    expect(getLocale()).toBe("en");
    expect(working.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(docElement.lang).toBe("en");

    const throwing = createMemoryStorage(true);
    stubBrowserEnv({ storage: throwing, languages: ["en-US"] });
    await expect(setLocale("zh-CN")).resolves.toBeUndefined();
    expect(getLocale()).toBe("zh-CN");
    expect(tSync("nav.settings")).toBe(zhCnMessages["nav.settings"]);
  });

  it("executes localeInitScript safely to set documentElement.lang pre-paint", () => {
    const storage = createMemoryStorage();
    storage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    expect(runInitScript(storage, ["en-US"])).toBe("zh-CN");

    const throwing = createMemoryStorage(true);
    expect(runInitScript(throwing, ["zh-Hans-CN"])).toBe("zh-CN");
  });

  it("interpolates placeholders and falls back to English when zh-CN fails to load", async () => {
    expect(tSync("common.count.keywords", { count: 42 })).toBe("42 keywords");
    expect(tSync("errors.code.auditPageLimit", { count: 50 })).toContain("50");

    registerLocaleLoader("zh-CN", () =>
      Promise.reject(new Error("chunk failed")),
    );

    const loaded = await ensureLocaleLoaded("zh-CN");
    expect(loaded).toBe(false);

    await expect(setLocale("zh-CN")).resolves.toBeUndefined();
    expect(getLocale()).toBe("zh-CN");
    expect(tSync("nav.settings")).toBe(enMessages["nav.settings"]);
    expect(tSync("common.count.keywords", { count: 7 })).toBe("7 keywords");
  });

  it("renders RichText tags cleanly, supports reordered Chinese templates, and escapes unsafe input", async () => {
    const enHtml = renderHelpHint();
    expect(enHtml).toContain("<code>DATAFORSEO_API_KEY</code>");
    expect(enHtml).toContain('<a href="/help/dataforseo">');

    await setLocale("zh-CN");
    const zhHtml = renderHelpHint();
    expect(zhHtml).toContain("<code>DATAFORSEO_API_KEY</code>");
    expect(zhHtml).toContain('<a href="/help/dataforseo">');
    expect(zhHtml.indexOf("<a ")).toBeLessThan(zhHtml.indexOf("<code>"));

    registerMessages("zh-CN", {
      "common.count.keywords":
        "前缀 <unknown>保留</unknown> <link>未闭合 {count}",
    });
    const edgeHtml = renderToStaticMarkup(
      el(RichText<"common.count.keywords">, {
        id: "common.count.keywords",
        values: { count: "<script>alert(1)</script>" },
        components: { link: (c) => el("a", { href: "/x" }, c) },
      }),
    );
    expect([
      edgeHtml.includes("<script>"),
      edgeHtml.includes("<unknown>"),
      edgeHtml.includes('<a href="/x">'),
    ]).toEqual([false, false, false]);
    expect(edgeHtml).toContain("&lt;unknown&gt;");
    expect(edgeHtml).toContain("&lt;link&gt;");
    expect(edgeHtml).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("formats numbers, dates, relative times, country names, and language names in English and Chinese", async () => {
    const threeHoursAgo = new Date(Date.now() - 3 * 3_600_000).toISOString();
    const justNow = new Date(Date.now() - 5_000).toISOString();
    const sampleDate = "2026-03-15T14:30:00.000Z";

    expect(formatNumber(12345)).toBe("12,345");
    expect(formatRelativeTime(threeHoursAgo)).toBe("3 hours ago");
    expect(formatSharedRelativeTime(justNow)).toBe("just now");
    expect(formatCountryName("US")).toBe("United States");
    expect(formatLanguageName("fr")).toBe("French");
    expect(formatDate(sampleDate)).toBeTruthy();
    expect(formatDateTime(sampleDate)).toBeTruthy();

    await setLocale("zh-CN");
    expect(formatNumber(15000, { notation: "compact" })).toBe("1.5万");
    expect(formatRelativeTime(threeHoursAgo)).toBe("3小时前");
    expect(formatSharedRelativeTime(justNow)).toBe("刚刚");
    expect(formatCountryName("US")).toBe("美国");
    expect(formatLanguageName("fr")).toBe("法语");
    expect(formatLanguageName("kri", "zh-CN", "Krio")).toBe("Krio");
    expect(formatDate(sampleDate)).toContain("2026");
  });

  it("selects singular vs plural keys via pluralKey", () => {
    const [one, other] = [
      "common.count.keywordsOne",
      "common.count.keywordsOther",
    ] as const;
    expect([
      pluralKey(1, one, other),
      pluralKey(0, one, other),
      pluralKey(5, one, other),
    ]).toEqual([one, other, other]);
  });

  it("translates pageHead and formatPageTitle across locales", async () => {
    for (const [locale, expectedTitle] of [
      ["en", "Settings - OpenSEO"],
      ["zh-CN", `${zhCnMessages["nav.settings"]} - OpenSEO`],
    ] as const) {
      await setLocale(locale);
      expect(formatPageTitle("nav.settings")).toBe(expectedTitle);
      expect(pageHead("nav.settings").meta).toEqual([
        { title: expectedTitle },
        { name: PAGE_TITLE_META_NAME, content: "nav.settings" },
      ]);
    }
  });

  it("gates rendering in LocaleGate until zh-CN chunk settles when initial locale is zh-CN", async () => {
    const storage = createMemoryStorage();
    storage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    stubBrowserEnv({ storage });
    const resolveLoad = registerDeferredZhCn();

    const loadPromise = ensureLocaleLoaded("zh-CN");
    const loadingHtml = renderLocaleGate();
    expect(loadingHtml).not.toContain("AppMounted");
    expect(loadingHtml).toContain("Loading");

    resolveLoad();
    await loadPromise;
    expect(renderLocaleGate()).toContain("AppMounted");
  });

  it("initializes catalogs, document lang, and preloads zh-CN via initAppI18n", async () => {
    const storage = createMemoryStorage();
    storage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    const { docElement } = stubBrowserEnv({ storage });
    docElement.lang = "";

    initAppI18n();
    expect(docElement.lang).toBe("zh-CN");
    expect(isTranslationKey("nav.settings")).toBe(true);
    await expect(ensureLocaleLoaded("zh-CN")).resolves.toBe(true);
    expect(tSync("nav.settings")).toBe(zhCnMessages["nav.settings"]);
  });

  it("exposes localized t, locale state, and formatters through useLocale and useI18n", async () => {
    function Sample() {
      const { locale: active, isReady } = useLocale();
      const i18n = useI18n();
      return el(
        "div",
        null,
        `${active}:${String(isReady)}|${i18n.locale}|${i18n.t("nav.dashboard")}|${i18n.formatNumber(1200)}|${i18n.formatCountryName("JP")}|${i18n.formatLanguageName("ja")}`,
      );
    }

    expect(renderToStaticMarkup(el(Sample))).toBe(
      "<div>en:true|en|Dashboard|1,200|Japan|Japanese</div>",
    );
    await setLocale("zh-CN");
    expect(renderToStaticMarkup(el(Sample))).toBe(
      "<div>zh-CN:true|zh-CN|概览|1,200|日本|日语</div>",
    );
  });

  it("shares a single window listener pair across concurrent subscribers and detaches on last unsubscribe", async () => {
    const env = stubBrowserEnv();
    const subscribe = captureStoreSubscribe(true);
    const listeners = [vi.fn(), vi.fn(), vi.fn(), vi.fn()];
    const unsubs = listeners.map((fn) => subscribe(fn));
    expect(env.addEventListener.mock.calls.map(([t]) => t)).toEqual([
      "openseo-locale-change",
      "storage",
    ]);

    env.storage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    env.dispatchEvent({ type: "storage", key: LOCALE_STORAGE_KEY });
    expect(env.docElement.lang).toBe("en");
    for (const fn of listeners) expect(fn).not.toHaveBeenCalled();

    await vi.waitFor(() => expect(env.docElement.lang).toBe("zh-CN"));
    for (const fn of listeners) expect(fn).toHaveBeenCalledTimes(1);

    for (const unsub of unsubs.slice(0, -1)) unsub();
    expect(env.removeEventListener).not.toHaveBeenCalled();
    unsubs.at(-1)?.();
    expect(env.removeEventListener.mock.calls.map(([t]) => t)).toEqual([
      "openseo-locale-change",
      "storage",
    ]);

    const reUnsub = subscribe(listeners[0]);
    expect(env.addEventListener).toHaveBeenCalledTimes(4);
    reUnsub();
    expect(env.removeEventListener).toHaveBeenCalledTimes(4);
  });

  it("defers storage-event notifications until uncached zh-CN loads and ignores stale syncs", async () => {
    const env = stubBrowserEnv();
    const resolveLoad = registerDeferredZhCn();
    const listener = vi.fn();
    const unsub = captureStoreSubscribe()(listener);
    try {
      env.storage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
      env.dispatchEvent({ type: "storage", key: LOCALE_STORAGE_KEY });
      expect(listener).not.toHaveBeenCalled();
      expect(env.docElement.lang).toBe("en");

      resolveLoad();
      await vi.waitFor(() => expect(listener).toHaveBeenCalledTimes(1));
      expect(env.docElement.lang).toBe("zh-CN");
      expect(tSync("nav.settings")).toBe(zhCnMessages["nav.settings"]);
      expect(renderLocaleGate()).toContain("AppMounted");

      // A newer local setLocale must supersede an in-flight storage sync.
      await setLocale("en");
      const resolveStale = registerDeferredZhCn();
      env.storage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
      env.dispatchEvent({ type: "storage", key: LOCALE_STORAGE_KEY });
      await setLocale("en");
      const afterLocalSet = listener.mock.calls.length;

      resolveStale();
      await Promise.resolve();
      await Promise.resolve();
      expect(getLocale()).toBe("en");
      expect(env.docElement.lang).toBe("en");
      expect(listener).toHaveBeenCalledTimes(afterLocalSet);
    } finally {
      unsub();
    }
  });
});
