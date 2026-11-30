import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type * as React from "react";
import { sortBy } from "remeda";
import { describe, expect, expectTypeOf, it } from "vitest";
import {
  type AppLocale,
  isTranslationKey,
  registerMessages,
  type RichTextProps,
  type RichTextRenderer,
  type TranslationKey,
  type TranslationParamNames,
  type TranslationParams,
  type TranslationParamsArgs,
  type TranslationParamValue,
} from "./index";
import { enMessages } from "./messages/en";
import { widgetsEn } from "./messages/en/widgets";
import { zhCnMessages } from "./messages/zh-CN";
import { widgetsZhCn } from "./messages/zh-CN/widgets";

function extractMatches(template: string, pattern: RegExp): string[] {
  return sortBy(
    [...new Set(Array.from(template.matchAll(pattern), (m) => m[1]))],
    (x) => x,
  );
}

describe("client i18n catalogs", () => {
  it("enforces compile-time parameter types for translation keys and RichText", () => {
    type CountArg = [params: Record<"count", TranslationParamValue>];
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
    >().toEqualTypeOf<CountArg>();
    expectTypeOf<RichTextRenderer>().toEqualTypeOf<
      (children: React.ReactNode) => React.ReactNode
    >();
    expectTypeOf<
      RichTextProps<"nav.settings">["values"]
    >().toEqualTypeOf<undefined>();
  });

  it("maintains strict key, placeholder, and rich-text tag parity between en and zh-CN catalogs", () => {
    registerMessages("en", enMessages);
    const enKeys = sortBy(Object.keys(enMessages), (k) => k);
    expect(sortBy(Object.keys(zhCnMessages), (k) => k)).toEqual(enKeys);

    for (const key of enKeys) {
      if (!isTranslationKey(key)) throw new Error(`Invalid key: ${key}`);
      const enVal = enMessages[key];
      const zhVal = zhCnMessages[key];
      expect(zhVal.trim().length, key).toBeGreaterThan(0);
      expect(extractMatches(zhVal, /\{([a-zA-Z0-9_]+)\}/g), key).toEqual(
        extractMatches(enVal, /\{([a-zA-Z0-9_]+)\}/g),
      );
      expect(
        extractMatches(zhVal, /<\/?([a-zA-Z][a-zA-Z0-9_-]*)>/g),
        key,
      ).toEqual(extractMatches(enVal, /<\/?([a-zA-Z][a-zA-Z0-9_-]*)>/g));
    }
  });

  it("keeps all widget and shared table keys inside the widgets domain catalog", () => {
    const enWidgetKeys = sortBy(Object.keys(widgetsEn), (k) => k);
    expect(sortBy(Object.keys(widgetsZhCn), (k) => k)).toEqual(enWidgetKeys);
    for (const key of enWidgetKeys) {
      expect(key.startsWith("widgets.")).toBe(true);
    }
  });

  it("keeps widget and widget-shared modules isolated to @/client/i18n/core and widgets.* keys", () => {
    const widgetDirFiles = readdirSync(
      resolve(process.cwd(), "src/client/widgets"),
    )
      .filter(
        (name) =>
          (name.endsWith(".ts") || name.endsWith(".tsx")) &&
          !name.endsWith(".test.ts"),
      )
      .map((name) => `src/client/widgets/${name}`);

    const widgetIsolatedFiles = [
      "src/client/components/table/DataTable.tsx",
      "src/client/components/table/TablePagination.tsx",
      "src/client/components/table/SortableHeader.tsx",
      "src/client/features/rank-tracking/RankTrackingColumns.tsx",
      "src/client/features/rank-tracking/RankTrackingTableParts.tsx",
      "src/client/lib/relative-time.ts",
      ...widgetDirFiles,
    ];

    for (const relPath of widgetIsolatedFiles) {
      const source = readFileSync(resolve(process.cwd(), relPath), "utf8");
      expect(source, relPath).not.toMatch(/from ["']@\/client\/i18n["']/);
      expect(source, relPath).not.toMatch(/from ["']@\/client\/i18n\/app["']/);
      expect(source, relPath).not.toMatch(/\bimport\s*\(/);
      if (relPath === "src/client/widgets/widgetI18n.ts") {
        expect(source, relPath).not.toMatch(
          /client\/i18n\/messages\/[^"']*index/,
        );
      } else {
        expect(source, relPath).not.toMatch(/client\/i18n\/messages\//);
      }
      for (const match of source.matchAll(
        /\b(?:t|tSync)\(\s*["']([^"']+)["']/g,
      )) {
        expect(match[1], relPath).toMatch(/^widgets\./);
        expect(
          Object.hasOwn(widgetsEn, match[1]),
          `${relPath}: ${match[1]}`,
        ).toBe(true);
      }
      for (const match of source.matchAll(/["'](widgets\.[^"']+)["']/g)) {
        expect(
          Object.hasOwn(widgetsEn, match[1]),
          `${relPath}: ${match[1]}`,
        ).toBe(true);
      }
    }
    const rankParts = readFileSync(
      resolve(
        process.cwd(),
        "src/client/features/rank-tracking/RankTrackingTableParts.tsx",
      ),
      "utf8",
    );
    expect(rankParts).not.toContain("exportRows");
    expect(rankParts).not.toContain("captureClientEvent");
  });
});
