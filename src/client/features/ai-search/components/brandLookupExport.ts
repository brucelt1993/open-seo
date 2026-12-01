import type { CsvValue } from "@/client/lib/csv";
import { formatPlatformLabel } from "@/client/features/ai-search/platformLabels";
import { tSync } from "@/client/i18n";
import type { BrandLookupResult } from "@/types/schemas/ai-search";

type CitationTab = "queries" | "pages";

type PageRow = BrandLookupResult["topPages"][number];
type QueryRow = BrandLookupResult["topQueries"][number];

export function buildBrandLookupExport(
  tab: CitationTab,
  sortedPages: PageRow[],
  sortedQueries: QueryRow[],
  t: typeof tSync = tSync,
): { headers: string[]; rows: CsvValue[][] } {
  if (tab === "pages") {
    return {
      headers: [
        t("aiSearch.brandLookup.export.pages.url"),
        t("aiSearch.brandLookup.export.pages.domain"),
        t("aiSearch.brandLookup.export.pages.platform"),
        t("aiSearch.brandLookup.export.pages.sourceMentions"),
        t("aiSearch.brandLookup.export.pages.sourceVolume"),
        t("aiSearch.brandLookup.export.pages.promptExamples"),
      ],
      rows: sortedPages.map((row) => [
        row.url,
        row.domain ?? "",
        formatPlatformLabel(row.platform),
        row.mentions ?? "",
        row.capturedVolume ?? "",
        row.keywords.map((keyword) => keyword.question).join("; "),
      ]),
    };
  }
  return {
    headers: [
      t("aiSearch.brandLookup.export.queries.query"),
      t("aiSearch.brandLookup.export.queries.platform"),
      t("aiSearch.brandLookup.export.queries.aiSearchVolume"),
      t("aiSearch.brandLookup.export.queries.firstSeen"),
      t("aiSearch.brandLookup.export.queries.lastSeen"),
    ],
    rows: sortedQueries.map((row) => [
      row.question,
      formatPlatformLabel(row.platform),
      row.aiSearchVolume ?? "",
      row.firstSeenAt ?? "",
      row.lastSeenAt ?? "",
    ]),
  };
}

export function brandLookupExportFilename(
  tab: CitationTab,
  resolvedTarget: string,
) {
  const slug = slugify(resolvedTarget);
  return tab === "pages"
    ? `ai-brand-lookup-pages-${slug}`
    : `ai-brand-lookup-queries-${slug}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
