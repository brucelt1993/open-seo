import { useCallback, useMemo } from "react";
import { Line, LineChart } from "recharts";
import {
  ChartGrid,
  ChartXAxis,
  ChartYAxis,
} from "@/client/components/ChartAxes";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/client/components/ui/chart";
import { useI18n } from "@/client/i18n";
import type { BacklinksOverviewData } from "./backlinksPageTypes";
import {
  formatCompactDate,
  formatMonthLabel,
  formatTooltipValue,
} from "./backlinksPageUtils";

const legend = <ChartLegend content={<ChartLegendContent />} />;

function useBacklinksChartFormatters() {
  const { t, locale, formatNumber } = useI18n();

  const formatAxisValue = useCallback(
    (value: unknown) => {
      if (typeof value !== "number") return "";
      return formatNumber(value, {
        notation: "compact",
        maximumFractionDigits: 1,
      });
    },
    [formatNumber],
  );

  const formatChartTick = useCallback(
    (value: unknown) =>
      typeof value === "string" ? formatMonthLabel(value, locale) : "",
    [locale],
  );

  const tooltip = useMemo(
    () => (
      <ChartTooltip
        content={
          <ChartTooltipContent
            labelFormatter={(value) =>
              typeof value === "string" ? formatCompactDate(value, locale) : ""
            }
            valueFormatter={(value) => formatTooltipValue(value, locale)}
          />
        }
      />
    ),
    [locale],
  );

  return { t, formatAxisValue, formatChartTick, tooltip };
}

export function BacklinksTrendChart({
  data,
}: {
  data: BacklinksOverviewData["trends"];
}) {
  const { t, formatAxisValue, formatChartTick, tooltip } =
    useBacklinksChartFormatters();
  const trendChartConfig = useMemo<ChartConfig>(
    () => ({
      backlinks: {
        label: t("backlinks.charts.series.backlinks"),
        color: "#2563eb",
      },
      referringDomains: {
        label: t("backlinks.charts.series.referringDomains"),
        color: "#e69f00",
      },
    }),
    [t],
  );

  if (data.length === 0) {
    return <EmptyChartState />;
  }

  return (
    <ChartContainer
      config={trendChartConfig}
      className="h-56"
      aria-label={t("backlinks.charts.growth.ariaLabel")}
    >
      <LineChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
        <ChartGrid />
        <ChartXAxis
          dataKey="date"
          tickFormatter={formatChartTick}
          minTickGap={24}
        />
        <ChartYAxis yAxisId="left" tickFormatter={formatAxisValue} width={60} />
        <ChartYAxis
          yAxisId="right"
          orientation="right"
          tickFormatter={formatAxisValue}
          width={60}
        />
        {tooltip}
        {legend}
        <Line
          yAxisId="left"
          type="monotone"
          dataKey="backlinks"
          stroke="var(--color-backlinks)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="referringDomains"
          stroke="var(--color-referringDomains)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}

export function BacklinksNewLostChart({
  data,
}: {
  data: BacklinksOverviewData["newLostTrends"];
}) {
  const { t, formatAxisValue, formatChartTick, tooltip } =
    useBacklinksChartFormatters();
  const newLostChartConfig = useMemo<ChartConfig>(
    () => ({
      lostBacklinks: {
        label: t("backlinks.charts.series.lostBacklinks"),
        color: "#d55e00",
      },
      newBacklinks: {
        label: t("backlinks.charts.series.newBacklinks"),
        color: "#2563eb",
      },
    }),
    [t],
  );

  if (data.length === 0) {
    return <EmptyChartState />;
  }

  return (
    <ChartContainer
      config={newLostChartConfig}
      className="h-56"
      aria-label={t("backlinks.charts.newLost.ariaLabel")}
    >
      <LineChart data={data} margin={{ left: 8, right: 8, top: 8, bottom: 0 }}>
        <ChartGrid />
        <ChartXAxis
          dataKey="date"
          tickFormatter={formatChartTick}
          minTickGap={24}
        />
        <ChartYAxis tickFormatter={formatAxisValue} width={60} />
        {tooltip}
        {legend}
        <Line
          type="monotone"
          dataKey="lostBacklinks"
          stroke="var(--color-lostBacklinks)"
          strokeWidth={2}
          dot={false}
        />
        <Line
          type="monotone"
          dataKey="newBacklinks"
          stroke="var(--color-newBacklinks)"
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ChartContainer>
  );
}

function EmptyChartState() {
  const { t } = useI18n();
  return (
    <div className="flex h-56 items-center justify-center text-sm text-muted-foreground">
      {t("backlinks.charts.empty")}
    </div>
  );
}
