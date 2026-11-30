import { isTranslationKey, resolveTemplate } from "@/client/i18n";

export const PAGE_TITLE_META_NAME = "openseo-title-key";

export function formatPageTitle(pageNameOrKey: string): string {
  const pageName = isTranslationKey(pageNameOrKey)
    ? resolveTemplate(pageNameOrKey)
    : pageNameOrKey;
  return `${pageName} - OpenSEO`;
}

// Page name first: browsers cut long tab titles from the end, so with several
// tabs open a product-first title would make them all look the same.
export function pageHead(pageNameOrKey: string) {
  return {
    meta: [
      { title: formatPageTitle(pageNameOrKey) },
      { name: PAGE_TITLE_META_NAME, content: pageNameOrKey },
    ],
  };
}
