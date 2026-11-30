import { useMemo, type ComponentProps } from "react";
import { Line, LineChart, ReferenceArea } from "recharts";
import { TrendingUp } from "lucide-react";
import { EmptyState } from "@/client/components/EmptyState";
import { SegmentedToggle } from "@/client/components/SegmentedToggle";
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
import { formatDate, getLocale, useI18n, type AppLocale } from "@/client/i18n";

export interface TrendSeries {
  /** key into each data row holding the position value (1 = best, serpDepth = bottom band) */
  dataKey: string;
  name: string;
  color: string;
  /** dashed = device line where nulls are plotted in the bottom "not found" band */
  strokeDasharray?: string;
}

/**
 * Shared inverted-axis line chart for rank trends. Y-axis is reversed so #1 is
 * pinned at the top and an improving line moves up. The very bottom of the
 * plot (= serpDepth) is a muted "Not found" band; callers plot
 * null positions at `serpDepth` so a drop reads as the line dipping into the
 * band rather than a silent gap.
 */
export function RankTrendChart({
  data,
  series,
  serpDepth,
  valueFormatter,
  showBottomBand = false,
}: {
  data: Array<Record<string, unknown>>;
  series: TrendSeries[];
  serpDepth: number;
  valueFormatter?: ComponentProps<typeof ChartTooltipContent>["valueFormatter"];
  /** Show the muted "not found" band — only meaningful for a
   * single keyword's position line, not for an averaged value. */
  showBottomBand?: boolean;
}) {
  const { t, locale } = useI18n();
  const timeAxis = useMemo(() => createTimeAxis(locale), [locale]);
  const config: ChartConfig = Object.fromEntries(
    series.map((s) => [s.dataKey, { label: s.name, color: s.color }]),
  );

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{t("rankTracking.chart.yAxisHint")}</span>
        <span className="inline-flex items-center gap-1">
          {t("rankTracking.chart.better")} <span aria-hidden>↑</span>
        </span>
      </div>
      <ChartContainer config={config} className="h-56">
        <LineChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
        >
          <ChartGrid />
          {/* Muted bottom band: not found */}
          {showBottomBand && (
            <ReferenceArea
              y1={serpDepth - 0.5}
              y2={serpDepth}
              fill="currentColor"
              fillOpacity={0.06}
              ifOverflow="extendDomain"
            />
          )}
          <ChartXAxis {...timeAxis} />
          <ChartYAxis
            reversed
            domain={[1, serpDepth]}
            allowDecimals={false}
            width={32}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                labelFormatter={(label) => formatDateLabel(label, locale)}
                valueFormatter={valueFormatter}
              />
            }
          />
          {series.map((s) => (
            <Line
              key={s.dataKey}
              type="monotone"
              dataKey={s.dataKey}
              stroke={`var(--color-${s.dataKey})`}
              strokeWidth={2}
              strokeDasharray={s.strokeDasharray}
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ChartContainer>
    </div>
  );
}

/** X axis for charts keyed by a `checkedAt` timestamp in ms. */
export function createTimeAxis(locale: AppLocale = getLocale()) {
  return {
    dataKey: "checkedAt",
    type: "number",
    scale: "time",
    domain: ["dataMin", "dataMax"],
    tickFormatter: (value: number) =>
      formatDate(value, { month: "short", day: "numeric" }, locale),
  } as const;
}

/** Tooltip label for a `checkedAt` timestamp: "Sep 28, 2026". */
export function formatDateLabel(
  label: unknown,
  locale: AppLocale = getLocale(),
): string {
  return typeof label === "number"
    ? formatDate(
        label,
        { month: "short", day: "numeric", year: "numeric" },
        locale,
      )
    : "";
}

export function TrendRangeToggle({
  value,
  onChange,
}: {
  value: number;
  onChange: (sinceDays: number) => void;
}) {
  const { t } = useI18n();
  const items = useMemo(
    () => [
      { value: "30", icon: null, label: t("rankTracking.chart.ranges.30d") },
      { value: "90", icon: null, label: t("rankTracking.chart.ranges.90d") },
      { value: "730", icon: null, label: t("rankTracking.chart.ranges.all") },
    ],
    [t],
  );
  return (
    <SegmentedToggle
      showLabels
      items={items}
      value={String(value)}
      onChange={(next) => onChange(Number(next))}
    />
  );
}

/** Shown instead of a trend chart until there are two checks to connect. */
export function TrendEmptyState({ checks }: { checks: number }) {
  const { t } = useI18n();
  return (
    <EmptyState
      icon={TrendingUp}
      size="sm"
      title={
        checks === 0
          ? t("rankTracking.chart.emptyNoHistoryTitle")
          : t("rankTracking.chart.emptyOneCheckTitle")
      }
      description={
        checks === 0
          ? t("rankTracking.chart.emptyNoHistoryDescription")
          : t("rankTracking.chart.emptyOneCheckDescription")
      }
    />
  );
}
