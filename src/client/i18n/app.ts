import * as React from "react";
import { useMatches } from "@tanstack/react-router";
import { PageLoading } from "@/client/components/Spinner";
import { PAGE_TITLE_META_NAME, formatPageTitle } from "@/client/lib/pageHead";
import {
  applyDocumentLocale,
  ensureLocaleLoaded,
  getLocale,
  isTranslationKey,
  registerLocaleLoader,
  registerMessages,
  useLocale,
} from "./core";
import { enMessages } from "./messages/en";
import type { TranslationKey } from "./types";

const zhCnLoader =
  !import.meta.env.SSR || import.meta.env.MODE === "test"
    ? () => import("./messages/zh-CN").then((mod) => mod.zhCnMessages)
    : undefined;

export function initAppI18n(): void {
  registerMessages("en", enMessages);
  if (zhCnLoader) {
    registerLocaleLoader("zh-CN", zhCnLoader);
  }
  const initial = getLocale();
  applyDocumentLocale(initial);
  if (typeof window !== "undefined" && initial !== "en") {
    void ensureLocaleLoaded(initial);
  }
}

export function LocaleGate({ children }: { children: React.ReactNode }) {
  const { locale, isReady } = useLocale();

  React.useEffect(() => {
    if (!isReady) {
      void ensureLocaleLoaded(locale);
    }
  }, [locale, isReady]);

  if (!isReady) {
    return React.createElement(PageLoading);
  }

  return React.createElement(React.Fragment, null, children);
}

function findActiveTitleKey(
  matches: ReturnType<typeof useMatches>,
): TranslationKey | null {
  for (let i = matches.length - 1; i >= 0; i--) {
    const meta = matches[i]?.meta;
    if (!meta) continue;
    let routeHasTitle = false;
    for (let j = meta.length - 1; j >= 0; j--) {
      const entry = meta[j];
      if (!entry) continue;
      if (
        "name" in entry &&
        entry.name === PAGE_TITLE_META_NAME &&
        typeof entry.content === "string" &&
        isTranslationKey(entry.content)
      ) {
        return entry.content;
      }
      if ("title" in entry && typeof entry.title === "string") {
        routeHasTitle = true;
      }
    }
    if (routeHasTitle) {
      return null;
    }
  }
  return null;
}

export function DocumentTitleSync(): null {
  const matches = useMatches();
  const { locale } = useLocale();

  React.useEffect(() => {
    const titleKey = findActiveTitleKey(matches);
    if (!titleKey) return;
    document.title = formatPageTitle(titleKey);
  }, [matches, locale]);

  return null;
}
