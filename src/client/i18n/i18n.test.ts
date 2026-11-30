import vm from "node:vm";
import type * as ReactModule from "react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from "vitest";

// Match startGoogleLink.test.ts: renderToStaticMarkup invokes getServerSnapshot
// (which stays "en"/true for SSR safety), so read the live snapshot in Node tests.
vi.mock("react", async () => {
  const actual = await vi.importActual<typeof ReactModule>("react");
  return {
    ...actual,
    useSyncExternalStore: (_subscribe: unknown, getSnapshot: () => unknown) =>
      getSnapshot(),
  };
});

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { sortBy } from "remeda";
import { PAGE_TITLE_META_NAME, pageHead } from "@/client/lib/pageHead";
import { formatRelativeTime as formatSharedRelativeTime } from "@/client/lib/relative-time";
import { initAppI18n, LocaleGate } from "./app";
import {
  type AppLocale,
  ensureLocaleLoaded,
  formatCountryName,
  formatDate,
  formatDateTime,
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
  type RichTextProps,
  type RichTextRenderer,
  setLocale,
  SUPPORTED_LOCALES,
  type TranslationKey,
  type TranslationParamNames,
  type TranslationParams,
  type TranslationParamsArgs,
  type TranslationParamValue,
  tSync,
  useI18n,
  useLocale,
} from "./index";
import { enMessages } from "./messages/en";
import { zhCnMessages } from "./messages/zh-CN";

type FakeStorage = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
  clear: () => void;
};

function createMemoryStorage(shouldThrow = false): FakeStorage {
  const store = new Map<string, string>();
  return {
    getItem(key) {
      if (shouldThrow) throw new Error("storage blocked");
      return store.get(key) ?? null;
    },
    setItem(key, value) {
      if (shouldThrow) throw new Error("storage blocked");
      store.set(key, value);
    },
    removeItem(key) {
      if (shouldThrow) throw new Error("storage blocked");
      store.delete(key);
    },
    clear() {
      store.clear();
    },
  };
}

function stubBrowserEnv({
  languages = ["en-US"],
  language = "en-US",
  storage = createMemoryStorage(),
}: {
  languages?: readonly string[];
  language?: string;
  storage?: FakeStorage;
} = {}) {
  const docElement = { lang: "en" };
  vi.stubGlobal("navigator", { languages, language });
  vi.stubGlobal("document", { documentElement: docElement });
  vi.stubGlobal("window", {
    localStorage: storage,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  });
  return { storage, docElement };
}

function runInitScript(
  storage: FakeStorage,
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

function renderHelpHint() {
  return renderToStaticMarkup(
    React.createElement(RichText<"errors.dataforseo.helpHint">, {
      id: "errors.dataforseo.helpHint",
      components: {
        code: (children) => React.createElement("code", null, children),
        link: (children) =>
          React.createElement("a", { href: "/help/dataforseo" }, children),
      },
    }),
  );
}

function renderLocaleGate() {
  return renderToStaticMarkup(
    React.createElement(
      LocaleGate,
      null,
      React.createElement("span", null, "AppMounted"),
    ),
  );
}

function extractPlaceholders(template: string): string[] {
  const matches = template.matchAll(/\{([a-zA-Z0-9_]+)\}/g);
  return sortBy([...new Set(Array.from(matches, (m) => m[1]))], (x) => x);
}

function extractRichTextTags(template: string): string[] {
  const matches = template.matchAll(/<\/?([a-zA-Z][a-zA-Z0-9_-]*)>/g);
  return sortBy([...new Set(Array.from(matches, (m) => m[1]))], (x) => x);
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
    expect(resolveBrowserLocale(["zh-CN"])).toBe("zh-CN");
    expect(resolveBrowserLocale(["zh-TW"])).toBe("zh-CN");
    expect(resolveBrowserLocale(["zh-Hans-SG"])).toBe("zh-CN");
    expect(resolveBrowserLocale(["fr", "zh-CN"])).toBe("zh-CN");
    expect(resolveBrowserLocale(["en-US", "zh-CN"])).toBe("en");
    expect(resolveBrowserLocale(["fr", "ja"])).toBe("en");
    expect(resolveBrowserLocale([])).toBe("en");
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
      React.createElement(RichText<"common.count.keywords">, {
        id: "common.count.keywords",
        values: { count: "<script>alert(1)</script>" },
        components: {
          link: (children) =>
            React.createElement("a", { href: "/x" }, children),
        },
      }),
    );
    expect(edgeHtml).not.toContain("<script>");
    expect(edgeHtml).not.toContain("<unknown>");
    expect(edgeHtml).not.toContain('<a href="/x">');
    expect(edgeHtml).toContain("&lt;unknown&gt;");
    expect(edgeHtml).toContain("&lt;link&gt;");
    expect(edgeHtml).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });

  it("formats numbers, dates, relative times, and country names in English and Chinese", async () => {
    const threeHoursAgo = new Date(
      Date.now() - 3 * 60 * 60 * 1000,
    ).toISOString();
    const justNow = new Date(Date.now() - 5 * 1000).toISOString();
    const sampleDate = "2026-03-15T14:30:00.000Z";

    expect(formatNumber(12345)).toBe("12,345");
    expect(formatRelativeTime(threeHoursAgo)).toBe("3 hours ago");
    expect(formatSharedRelativeTime(justNow)).toBe("just now");
    expect(formatCountryName("US")).toBe("United States");
    expect(formatDate(sampleDate)).toBeTruthy();
    expect(formatDateTime(sampleDate)).toBeTruthy();

    await setLocale("zh-CN");
    expect(formatNumber(15000, { notation: "compact" })).toBe("1.5万");
    expect(formatRelativeTime(threeHoursAgo)).toBe("3小时前");
    expect(formatSharedRelativeTime(justNow)).toBe("刚刚");
    expect(formatCountryName("US")).toBe("美国");
    expect(formatDate(sampleDate)).toContain("2026");
  });

  it("selects singular vs plural keys via pluralKey", () => {
    expect(
      pluralKey(1, "common.count.keywordsOne", "common.count.keywordsOther"),
    ).toBe("common.count.keywordsOne");
    expect(
      pluralKey(0, "common.count.keywordsOne", "common.count.keywordsOther"),
    ).toBe("common.count.keywordsOther");
    expect(
      pluralKey(5, "common.count.keywordsOne", "common.count.keywordsOther"),
    ).toBe("common.count.keywordsOther");
  });

  it("translates known keys in pageHead and passes unmigrated titles verbatim", async () => {
    const translated = pageHead("nav.settings");
    expect(translated.meta).toEqual([
      { title: "Settings - OpenSEO" },
      { name: PAGE_TITLE_META_NAME, content: "nav.settings" },
    ]);

    const verbatim = pageHead("Settings");
    expect(verbatim.meta).toEqual([
      { title: "Settings - OpenSEO" },
      { name: PAGE_TITLE_META_NAME, content: "Settings" },
    ]);

    await setLocale("zh-CN");
    expect(pageHead("nav.settings").meta[0]).toEqual({
      title: `${zhCnMessages["nav.settings"]} - OpenSEO`,
    });
    expect(pageHead("Settings").meta[0]).toEqual({
      title: "Settings - OpenSEO",
    });
  });

  it("gates rendering in LocaleGate until zh-CN chunk settles when initial locale is zh-CN", async () => {
    const storage = createMemoryStorage();
    storage.setItem(LOCALE_STORAGE_KEY, "zh-CN");
    stubBrowserEnv({ storage });

    let resolveLoad!: (messages: typeof zhCnMessages) => void;
    registerLocaleLoader(
      "zh-CN",
      () =>
        new Promise((resolve) => {
          resolveLoad = resolve;
        }),
    );

    const loadPromise = ensureLocaleLoaded("zh-CN");
    const loadingHtml = renderLocaleGate();
    expect(loadingHtml).not.toContain("AppMounted");
    expect(loadingHtml).toContain("Loading");

    resolveLoad(zhCnMessages);
    await loadPromise;
    expect(renderLocaleGate()).toContain("AppMounted");

    initAppI18n();
  });

  it("exposes localized t, locale state, and formatters through useLocale and useI18n", async () => {
    function Sample() {
      const { locale: activeLocale, isReady } = useLocale();
      const {
        locale,
        t,
        formatNumber: fmtNum,
        formatCountryName: fmtCountry,
      } = useI18n();
      return React.createElement(
        "div",
        null,
        `${activeLocale}:${String(isReady)}|${locale}|${t("nav.dashboard")}|${fmtNum(1200)}|${fmtCountry("JP")}`,
      );
    }

    expect(renderToStaticMarkup(React.createElement(Sample))).toBe(
      "<div>en:true|en|Dashboard|1,200|Japan</div>",
    );

    await setLocale("zh-CN");
    expect(renderToStaticMarkup(React.createElement(Sample))).toBe(
      "<div>zh-CN:true|zh-CN|概览|1,200|日本</div>",
    );
  });

  it("enforces compile-time parameter types for translation keys and RichText", () => {
    expectTypeOf<AppLocale>().toEqualTypeOf<"en" | "zh-CN">();
    expectTypeOf<"nav.settings">().toExtend<TranslationKey>();
    expectTypeOf<TranslationParamNames<"nav.settings">>().toBeNever();
    expectTypeOf<
      TranslationParamNames<"common.count.keywords">
    >().toEqualTypeOf<"count">();
    expectTypeOf<TranslationParams<"common.count.keywords">>().toEqualTypeOf<
      Record<"count", TranslationParamValue>
    >();
    expectTypeOf<TranslationParamsArgs<"nav.settings">>().toEqualTypeOf<[]>();
    expectTypeOf<
      TranslationParamsArgs<"common.count.keywords">
    >().toEqualTypeOf<[params: Record<"count", TranslationParamValue>]>();
    expectTypeOf<RichTextRenderer>().toEqualTypeOf<
      (children: React.ReactNode) => React.ReactNode
    >();
    expectTypeOf<
      RichTextProps<"nav.settings">["values"]
    >().toEqualTypeOf<undefined>();
  });

  it("maintains strict key, placeholder, and rich-text tag parity between en and zh-CN catalogs", () => {
    const enKeys = sortBy(Object.keys(enMessages), (k) => k);
    const zhKeys = sortBy(Object.keys(zhCnMessages), (k) => k);

    expect(zhKeys).toEqual(enKeys);

    for (const key of enKeys) {
      if (!isTranslationKey(key)) {
        throw new Error(`Expected valid translation key: ${key}`);
      }
      const enVal = enMessages[key];
      const zhVal = zhCnMessages[key];
      expect(
        zhVal.trim().length,
        `empty zh-CN string for ${key}`,
      ).toBeGreaterThan(0);
      expect(
        extractPlaceholders(zhVal),
        `placeholder mismatch for ${key}`,
      ).toEqual(extractPlaceholders(enVal));
      expect(
        extractRichTextTags(zhVal),
        `rich-text tag mismatch for ${key}`,
      ).toEqual(extractRichTextTags(enVal));
    }
  });
});
