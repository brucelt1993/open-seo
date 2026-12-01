import type { CsvValue } from "@/client/lib/csv";
import { getKeywordResearchHeaders } from "@/client/features/keywords/state/keywordControllerActions";
import { formatDate, formatNumber, tSync, type AppLocale } from "@/client/i18n";
import type { SavedKeywordRow } from "@/types/keywords";
import type { GetSavedKeywordsInput } from "@/types/schemas/keywords";

export const SAVED_KEYWORD_PAGE_SIZES = [50, 100, 250] as const;

export function getSavedKeywordExportHeaders(): string[] {
  return [
    ...getKeywordResearchHeaders(),
    tSync("savedKeywords.export.tags"),
    tSync("savedKeywords.export.fetchedAt"),
  ];
}

export function savedKeywordExportRow(row: SavedKeywordRow): CsvValue[] {
  return [
    row.keyword,
    row.searchVolume ?? "",
    row.cpc ?? "",
    row.competition ?? "",
    row.keywordDifficulty ?? "",
    row.intent ?? "",
    row.tags.map((tag) => tag.name).join(", "),
    row.fetchedAt ?? "",
  ];
}

export function toSavedKeywordSort(
  value: string | undefined,
): GetSavedKeywordsInput["sort"] {
  if (
    value === "keyword" ||
    value === "searchVolume" ||
    value === "cpc" ||
    value === "competition" ||
    value === "keywordDifficulty" ||
    value === "fetchedAt"
  ) {
    return value;
  }
  return "createdAt";
}

export function formatSavedKeywordNumber(
  value: number | null | undefined,
  locale?: AppLocale,
) {
  if (value == null) return "-";
  return formatNumber(value, undefined, locale);
}

export function formatSavedKeywordDate(
  value: string | null | undefined,
  locale?: AppLocale,
) {
  if (!value) return "-";
  return formatDate(value, undefined, locale);
}
