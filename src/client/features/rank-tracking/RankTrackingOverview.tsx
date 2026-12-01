import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Area, AreaChart } from "recharts";
import { getRankConfigTrend } from "@/serverFunctions/rank-tracking";
import { QueryState } from "@/client/components/QueryState";
import { Skeleton } from "@/client/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import {
  ChartGrid,
  ChartXAxis,
  ChartYAxis,
} from "@/client/components/ChartAxes";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/client/components/ui/chart";
import { useI18n } from "@/client/i18n";
import {
  createTimeAxis,
  formatDateLabel,
  TrendEmptyState,
  TrendRangeToggle,
} from "./RankTrackingTrendChart";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";

const BUCKET_DEFS = [
  {
    key: "top3",
    labelKey: "rankTracking.overview.buckets.top3",
    color: "#1e40af",
  },
  {
    key: "top4to10",
    labelKey: "rankTracking.overview.buckets.top4to10",
    color: "#56b4e9",
  },
  {
    key: "top11to20",
    labelKey: "rankTracking.overview.buckets.top11to20",
    color: "#e69f00",
  },
  {
    key: "notRanking",
    labelKey: "rankTracking.overview.buckets.notRanking",
    color: "#6b7280",
  },
  // Missing data, not a ranking: lighter fill so it doesn't read as lost
  // positions.
  {
    key: "notChecked",
    labelKey: "rankTracking.overview.buckets.notChecked",
    color: "#d1d5db",
    hintKey: "rankTracking.overview.buckets.notCheckedHint",
  },
] as const;

export function RankTrackingOverview({
  device,
  projectId,
  configId,
}: {
  device: "desktop" | "mobile";
  projectId: string;
  configId: string;
}) {
  const { t, locale, formatNumber } = useI18n();
  const [sinceDays, setSinceDays] = useState(730);

  const buckets = useMemo(
    () =>
      BUCKET_DEFS.map((b) => ({
        key: b.key,
        label: t(b.labelKey),
        color: b.color,
        hint: "hintKey" in b ? t(b.hintKey) : undefined,
      })),
    [t],
  );
  const chartConfig = useMemo<ChartConfig>(
    () =>
      Object.fromEntries(
        buckets.map((b) => [b.key, { label: b.label, color: b.color }]),
      ),
    [buckets],
  );
  const timeAxis = useMemo(() => createTimeAxis(locale), [locale]);

  const trendQuery = useQuery({
    queryKey: ["rankConfigTrend", projectId, configId, device, sinceDays],
    queryFn: () =>
      getRankConfigTrend({
        data: { projectId, configId, device, sinceDays },
      }),
  });
  const trend = trendQuery.data;

  const chartData = useMemo(
    () =>
      (trend ?? []).map((p) => ({
        checkedAt: parseDbTimestamp(p.checkedAt).getTime(),
        top3: p.top3,
        top4to10: p.top4to10,
        top11to20: p.top11to20,
        notRanking: p.notRanking,
        notChecked: p.notChecked,
      })),
    [trend],
  );

  return (
    <div className="px-4 pt-4 pb-4">
      <div className="space-y-2 rounded-lg border border-border p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-medium">
            {t("rankTracking.overview.title")}
          </span>
          <TrendRangeToggle value={sinceDays} onChange={setSinceDays} />
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {buckets.map((b) => {
            const className =
              "inline-flex items-center gap-1 text-[11px] text-muted-foreground";
            const swatch = (
              <span
                className="size-2 rounded-sm"
                style={{ backgroundColor: b.color }}
              />
            );
            return b.hint ? (
              <Tooltip key={b.key}>
                <TooltipTrigger
                  render={<span className={`${className} cursor-help`} />}
                >
                  {swatch}
                  <span className="underline decoration-dotted underline-offset-2">
                    {b.label}
                  </span>
                </TooltipTrigger>
                <TooltipContent>{b.hint}</TooltipContent>
              </Tooltip>
            ) : (
              <span key={b.key} className={className}>
                {swatch}
                {b.label}
              </span>
            );
          })}
        </div>

        <QueryState
          query={trendQuery}
          errorFallback={t("rankTracking.overview.loadError")}
          loading={<Skeleton className="h-[220px] w-full" />}
        >
          {() =>
            chartData.length <= 1 ? (
              <TrendEmptyState checks={chartData.length} />
            ) : (
              <ChartContainer config={chartConfig} className="h-[220px]">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
                >
                  <ChartGrid />
                  <ChartXAxis {...timeAxis} />
                  <ChartYAxis allowDecimals={false} width={28} />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        labelFormatter={(label) =>
                          formatDateLabel(label, locale)
                        }
                        valueFormatter={(value) => formatNumber(Number(value))}
                      />
                    }
                  />
                  {buckets.map((b) => (
                    <Area
                      key={b.key}
                      type="monotone"
                      dataKey={b.key}
                      stackId="positions"
                      stroke={`var(--color-${b.key})`}
                      fill={`var(--color-${b.key})`}
                      fillOpacity={0.7}
                      isAnimationActive={false}
                    />
                  ))}
                </AreaChart>
              </ChartContainer>
            )
          }
        </QueryState>
      </div>
    </div>
  );
}
