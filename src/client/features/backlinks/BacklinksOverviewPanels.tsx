import { MetricsTable } from "@/client/components/MetricsTable";
import { Info } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Badge } from "@/client/components/ui/badge";
import { HelpLabel } from "@/client/components/HelpLabel";
import { getResearchScopeLabel } from "@/client/features/domain/researchScopeMessages";
import { useI18n, type TranslationKey } from "@/client/i18n";
import {
  BacklinksNewLostChart,
  BacklinksTrendChart,
} from "./BacklinksPageCharts";
import type { BacklinksOverviewData } from "./backlinksPageTypes";
import { formatRelativeTimestamp } from "./backlinksPageUtils";

type SummaryStat = { label: string; value: string; description: string };

const SCOPE_NOTE_KEYS = {
  exact_url: "backlinks.scopeAlert.exactUrl",
  subfolder: "backlinks.scopeAlert.subfolder",
} as const satisfies Partial<
  Record<BacklinksOverviewData["scope"], TranslationKey>
>;

export function BacklinksScopeAlert({
  scope,
}: {
  scope: BacklinksOverviewData["scope"];
}) {
  const { t } = useI18n();
  const noteKey =
    scope === "exact_url"
      ? SCOPE_NOTE_KEYS.exact_url
      : scope === "subfolder"
        ? SCOPE_NOTE_KEYS.subfolder
        : undefined;
  if (!noteKey) return null;
  return (
    <Alert variant="info">
      <Info />
      <AlertDescription className="text-foreground">
        {t(noteKey)}
      </AlertDescription>
    </Alert>
  );
}

/** The header and overview sections at the top of the results card. */
export function BacklinksOverviewPanels({
  data,
  summaryStats,
}: {
  data: BacklinksOverviewData;
  summaryStats: SummaryStat[];
}) {
  const { t, locale } = useI18n();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold break-all">
            {data.displayTarget}
          </h2>
          <Badge variant="outline">
            {getResearchScopeLabel(data.scope, t)}
          </Badge>
        </div>
        <p className="ml-auto text-xs text-muted-foreground">
          {t("common.time.updatedAt", {
            time: formatRelativeTimestamp(
              data.fetchedAt,
              locale,
              t("backlinks.overview.recently"),
            ),
          })}
        </p>
      </div>
      <div className="px-4 pb-4">
        <OverviewGrid data={data} summaryStats={summaryStats} />
      </div>
    </>
  );
}

function OverviewGrid({
  data,
  summaryStats,
}: {
  data: BacklinksOverviewData;
  summaryStats: SummaryStat[];
}) {
  const { t } = useI18n();
  // Trend charts need history/live, which only takes a whole hostname.
  const domainScope = data.scope === "domain" || data.scope === "subdomains";

  return (
    <div
      className={`grid grid-cols-1 gap-3 ${domainScope ? "md:grid-cols-2 xl:grid-cols-3" : ""}`}
    >
      <div
        className={`w-full max-w-xl rounded-lg border border-border p-3 ${domainScope ? "md:col-span-2 xl:col-span-1" : ""}`}
      >
        <MetricsTable
          rows={summaryStats.map((item) => ({
            label: <HelpLabel label={item.label} helpText={item.description} />,
            value: item.value,
          }))}
        />
      </div>
      {domainScope ? (
        <>
          <TrendPanel
            title={t("backlinks.charts.growth.title")}
            description={
              data.scope === "domain"
                ? t("backlinks.charts.growth.descriptionDomain")
                : t("backlinks.charts.growth.descriptionSubdomains")
            }
          >
            <BacklinksTrendChart data={data.trends} />
          </TrendPanel>
          <TrendPanel
            title={t("backlinks.charts.newLost.title")}
            description={t("backlinks.charts.newLost.description")}
          >
            <BacklinksNewLostChart data={data.newLostTrends} />
          </TrendPanel>
        </>
      ) : null}
    </div>
  );
}

function TrendPanel({
  children,
  description,
  title,
}: {
  children: React.ReactNode;
  description: string;
  title: string;
}) {
  return (
    <div className="space-y-2 rounded-lg border border-border p-3">
      <div>
        <h3 className="text-sm font-medium">{title}</h3>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
