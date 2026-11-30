import type { ReactNode } from "react";
import type { KeywordResearchRow } from "@/types/keywords";
import { Card, CardContent } from "@/client/components/ui/card";
import { ScoreBadge } from "@/client/components/table/ScoreBadge";
import { useI18n } from "@/client/i18n";
import { lastTwelveMonths } from "../utils";
import { AreaTrendChart } from "./DisplayPrimitives";
import { IntentBadge } from "./IntentBadge";
export { SerpAnalysisCard } from "./SerpAnalysisCard";

export type { SortDir, SortField } from "./DisplayPrimitives";

function formatTrendRange(
  trend: KeywordResearchRow["trend"],
  t: ReturnType<typeof useI18n>["t"],
  formatDate: ReturnType<typeof useI18n>["formatDate"],
): string {
  const last12 = lastTwelveMonths(trend);
  if (last12.length === 0) return t("keywords.overview.last12Months");

  const [startLabel, endLabel] = [last12[0], last12[last12.length - 1]].map(
    (m) =>
      formatDate(new Date(Date.UTC(m.year, m.month - 1, 1)), {
        year: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
  );
  return startLabel === endLabel
    ? startLabel
    : t("keywords.overview.trendRange", { start: startLabel, end: endLabel });
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="flex h-6 items-center text-lg font-semibold tabular-nums">
        {children}
      </dd>
    </div>
  );
}

/** The metrics and search trend of the keyword selected in the table. */
export function KeywordOverviewCard({
  keyword,
}: {
  keyword: KeywordResearchRow;
}) {
  const { t, formatDate, formatNumber } = useI18n();
  return (
    <Card size="sm" className="shrink-0">
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="min-w-0 truncate font-semibold">{keyword.keyword}</h2>
          <IntentBadge intent={keyword.intent} />
        </div>
        <dl className="flex flex-wrap justify-between gap-x-4 gap-y-2">
          <Stat label={t("keywords.table.columns.volume")}>
            {keyword.searchVolume == null
              ? "-"
              : formatNumber(keyword.searchVolume)}
          </Stat>
          <Stat label={t("keywords.filters.difficulty")}>
            <ScoreBadge value={keyword.keywordDifficulty} />
          </Stat>
          <Stat label={t("keywords.table.columns.cpc")}>
            {keyword.cpc == null
              ? "-"
              : `$${formatNumber(keyword.cpc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          </Stat>
          <Stat label={t("keywords.overview.competition")}>
            {keyword.competition == null
              ? "-"
              : formatNumber(keyword.competition, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
          </Stat>
        </dl>
        {keyword.trend.length > 0 ? (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              {t("keywords.overview.searchTrends", {
                range: formatTrendRange(keyword.trend, t, formatDate),
              })}
            </p>
            <AreaTrendChart trend={keyword.trend} className="h-[120px]" />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
