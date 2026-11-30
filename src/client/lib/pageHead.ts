import { resolveTemplate, type TranslationKey } from "@/client/i18n";

export const PAGE_TITLE_META_NAME = "openseo-title-key";

export function formatPageTitle(titleKey: TranslationKey): string {
  return `${resolveTemplate(titleKey)} - OpenSEO`;
}

// Page name first: browsers cut long tab titles from the end, so with several
// tabs open a product-first title would make them all look the same.
export function pageHead(titleKey: TranslationKey) {
  return {
    meta: [
      { title: formatPageTitle(titleKey) },
      { name: PAGE_TITLE_META_NAME, content: titleKey },
    ],
  };
}
