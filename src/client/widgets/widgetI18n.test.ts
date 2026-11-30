import { afterEach, describe, expect, it, vi } from "vitest";
import { LOCALE_STORAGE_KEY } from "@/client/i18n/core";
import { widgetsEn } from "@/client/i18n/messages/en/widgets";
import { widgetsZhCn } from "@/client/i18n/messages/zh-CN/widgets";

// testSetup.ts registers the full enMessages catalog at module load, so each
// test loads fresh core + widgetI18n modules to verify isolated widget init.
async function loadIsolatedWidgetI18n() {
  vi.resetModules();
  const [core, widgetI18n] = await Promise.all([
    import("@/client/i18n/core"),
    import("./widgetI18n"),
  ]);
  return { core, widgetI18n };
}

describe("widget i18n isolation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("handles throwing localStorage, resolves navigator.language fallback, and translates widgets.* without app catalogs", async () => {
    const docElement = { lang: "en" };
    const blockedWindow = {};
    Object.defineProperty(blockedWindow, "localStorage", {
      get() {
        throw new Error("sandboxed iframe blocked localStorage");
      },
    });
    vi.stubGlobal("window", blockedWindow);
    vi.stubGlobal("document", { documentElement: docElement });
    vi.stubGlobal("navigator", { language: "zh-CN" });

    const zhEnv = await loadIsolatedWidgetI18n();
    expect(zhEnv.widgetI18n.initWidgetI18n()).toBe("zh-CN");
    expect(docElement.lang).toBe("zh-CN");
    expect(zhEnv.core.isTranslationKey("widgets.rankTracker.title")).toBe(true);
    expect(zhEnv.core.isTranslationKey("nav.settings")).toBe(false);
    expect(zhEnv.core.tSync("widgets.rankTracker.title")).toBe(
      widgetsZhCn["widgets.rankTracker.title"],
    );
    expect(zhEnv.core.tSync("widgets.serp.askPrompt")).toBe(
      widgetsZhCn["widgets.serp.askPrompt"],
    );
    expect(
      zhEnv.core.tSync("widgets.rankTable.tooltips.localVolume", {
        location: "Austin, Texas",
      }),
    ).toContain("Austin, Texas");

    vi.stubGlobal("navigator", { languages: ["fr-FR"], language: "fr-FR" });
    const fallbackEnv = await loadIsolatedWidgetI18n();
    expect(fallbackEnv.widgetI18n.initWidgetI18n()).toBe("en");
    expect(docElement.lang).toBe("en");
    expect(fallbackEnv.core.isTranslationKey("nav.settings")).toBe(false);
    expect(fallbackEnv.core.tSync("widgets.rankTracker.title")).toBe(
      widgetsEn["widgets.rankTracker.title"],
    );
  });

  it("reads persisted openseo-locale when storage is accessible in embed mode", async () => {
    const store = new Map<string, string>([[LOCALE_STORAGE_KEY, "zh-CN"]]);
    const docElement = { lang: "en" };
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
      },
    });
    vi.stubGlobal("document", { documentElement: docElement });
    vi.stubGlobal("navigator", { languages: ["en-US"], language: "en-US" });

    const { core, widgetI18n } = await loadIsolatedWidgetI18n();
    expect(widgetI18n.initWidgetI18n()).toBe("zh-CN");
    expect(docElement.lang).toBe("zh-CN");
    expect(core.tSync("widgets.searchConsole.title")).toBe(
      widgetsZhCn["widgets.searchConsole.title"],
    );
  });
});
