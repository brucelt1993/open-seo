import { Bar, BarChart } from "recharts";
import { ChartColumn, Info } from "lucide-react";
import type { BillingUsage as BillingUsageData } from "@/server/billing/usage";
import {
  ChartGrid,
  ChartXAxis,
  ChartYAxis,
} from "@/client/components/ChartAxes";
import { EmptyState } from "@/client/components/EmptyState";
import { QueryState } from "@/client/components/QueryState";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/client/components/ui/chart";
import { Skeleton } from "@/client/components/ui/skeleton";
import { useBillingUsage } from "@/client/features/billing/useBillingUsage";
import { useI18n, type TranslationKey } from "@/client/i18n";

// Usage events carry a project from Nov 1, 2026. Until that day leaves the
// 30-day window, older usage still shows as Workspace.
const PROJECT_USAGE_COMPLETE_AT = Date.parse("2026-12-02T00:00:00Z");

const FEATURE_LABEL_KEYS = {
  "Keyword Research": "nav.keywordResearch",
  "Domain Overview": "nav.domainOverview",
  Backlinks: "nav.backlinks",
  "Site Audit": "nav.siteAudit",
  "Rank Tracking": "nav.rankTracking",
  "Local SEO": "nav.localSeo",
  "AI Citations": "billing.usage.feature.aiCitations",
  "AI Prompt Responses": "billing.usage.feature.aiPromptResponses",
  "AI Search": "billing.usage.feature.aiSearch",
  Onboarding: "billing.usage.feature.onboarding",
  "SAM Agent": "billing.usage.feature.samAgent",
  Other: "billing.usage.other",
} as const satisfies Record<string, TranslationKey>;

function isKnownFeatureLabel(
  label: string,
): label is keyof typeof FEATURE_LABEL_KEYS {
  return Object.hasOwn(FEATURE_LABEL_KEYS, label);
}

const ARCHIVED_SUFFIX = " (archived)";

function translateFeatureLabel(
  label: string,
  t: ReturnType<typeof useI18n>["t"],
): string {
  return isKnownFeatureLabel(label) ? t(FEATURE_LABEL_KEYS[label]) : label;
}

function translateProjectLabel(
  label: string,
  t: ReturnType<typeof useI18n>["t"],
): string {
  if (label === "Workspace") return t("billing.usage.workspace");
  if (label === "Other") return t("billing.usage.other");
  if (label.endsWith(ARCHIVED_SUFFIX)) {
    return t("billing.usage.archivedProject", {
      name: label.slice(0, -ARCHIVED_SUFFIX.length),
    });
  }
  return label;
}

/** The billing Usage tab: the last 30 days by day, feature and project. */
export function BillingUsage() {
  const { t } = useI18n();
  const usageQuery = useBillingUsage();

  return (
    <QueryState
      query={usageQuery}
      errorFallback={t("billing.usage.loadError")}
      loading={<UsageSkeleton />}
    >
      {(usage) => <UsageReport usage={usage} />}
    </QueryState>
  );
}

function UsageReport({ usage }: { usage: BillingUsageData }) {
  const { t } = useI18n();
  const totalUsd = usage.days.reduce((sum, day) => sum + day.usd, 0);

  // Every section would be empty, so one empty state stands for all three.
  if (totalUsd === 0) {
    return (
      <EmptyState
        variant="plain"
        icon={ChartColumn}
        title={t("billing.usage.emptyTitle")}
        description={t("billing.usage.emptyDescription")}
      />
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div>
          <p className="text-xs text-muted-foreground">
            {t("billing.usage.totalLabel")}
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight tabular-nums">
            ${totalUsd.toFixed(2)}
          </p>
        </div>
        <UsageChart days={usage.days} />
      </section>

      {Date.now() < PROJECT_USAGE_COMPLETE_AT ? (
        <Alert>
          <Info />
          <AlertDescription>
            {t("billing.usage.projectTrackingNotice")}
          </AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-8 md:grid-cols-2">
        <Breakdown
          title={t("billing.usage.byFeature")}
          rows={usage.features.map((row) => ({
            ...row,
            label: translateFeatureLabel(row.label, t),
          }))}
        />
        <Breakdown
          title={t("billing.usage.byProject")}
          rows={usage.projects.map((row) => ({
            ...row,
            label: translateProjectLabel(row.label, t),
          }))}
        />
      </div>
    </div>
  );
}

function UsageChart({ days }: { days: BillingUsageData["days"] }) {
  const { t, formatDate } = useI18n();
  const chartConfig = {
    usd: { label: t("billing.usage.seriesLabel"), color: "var(--chart-1)" },
  } satisfies ChartConfig;
  const formatShortDate = (timestamp: number) =>
    formatDate(timestamp, { month: "short", day: "numeric" });

  return (
    <div className="h-40 w-full min-w-0">
      <ChartContainer config={chartConfig} className="h-full">
        <BarChart data={days} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <ChartGrid />
          <ChartXAxis
            dataKey="date"
            tickFormatter={formatShortDate}
            minTickGap={40}
          />
          <ChartYAxis tickFormatter={formatUsdAxis} />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(label: unknown) =>
                  typeof label === "number" ? formatShortDate(label) : ""
                }
                valueFormatter={(value) => `$${Number(value).toFixed(2)}`}
              />
            }
          />
          <Bar
            dataKey="usd"
            fill="var(--color-usd)"
            radius={[2, 2, 0, 0]}
            maxBarSize={12}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}

function Breakdown({
  title,
  rows,
}: {
  title: string;
  rows: BillingUsageData["features"];
}) {
  const total = rows.reduce((sum, row) => sum + row.usd, 0);

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-medium">{title}</h3>
      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.label} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <span className="min-w-0 truncate">{row.label}</span>
              <span className="text-muted-foreground tabular-nums">
                ${row.usd.toFixed(2)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-chart-1"
                style={{ width: `${(row.usd / total) * 100}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function UsageSkeleton() {
  return (
    <div aria-busy className="space-y-8">
      <div className="space-y-4">
        <div className="space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-7 w-20" />
        </div>
        <Skeleton className="h-40 w-full" />
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        {[0, 1].map((column) => (
          <div key={column} className="space-y-3">
            {[0, 1, 2, 3].map((row) => (
              <Skeleton key={row} className="h-4 w-full" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function formatUsdAxis(value: number) {
  return `$${value % 1 === 0 ? value : value.toFixed(2)}`;
}
