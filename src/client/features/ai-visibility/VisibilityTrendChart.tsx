import { useMemo } from "react";
import { Line, LineChart } from "recharts";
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
import type { AiTrend } from "@/shared/ai-visibility";

export const trendSeries = [
  {
    key: "mentionRate",
    labelKey: "aiVisibility.trend.brandMentions",
    color: "#2563eb",
  },
  {
    key: "citationRate",
    labelKey: "aiVisibility.trend.ownedCitations",
    color: "#e69f00",
  },
] as const;

/**
 * One point per calendar day, using the latest run in the selected period.
 * A run without eligible answers
 * leaves a gap, not a zero.
 */
export function VisibilityTrendChart({ trend }: { trend: AiTrend }) {
  const { t, formatDate, formatDateTime, formatNumber } = useI18n();
  const chartConfig = useMemo<ChartConfig>(
    () =>
      Object.fromEntries(
        trendSeries.map((series) => [
          series.key,
          { label: t(series.labelKey), color: series.color },
        ]),
      ),
    [t],
  );
  const data = useMemo(() => {
    const start = Date.parse(trend.current.start);
    const latestByDay = new Map<string, AiTrend["runs"][number]>();
    // Runs arrive oldest first; a later run replaces that day's earlier point.
    for (const run of trend.runs) {
      if (Date.parse(run.createdAt) <= start) continue;
      latestByDay.set(new Date(run.createdAt).toDateString(), run);
    }
    return [...latestByDay.values()].map((run) => ({
      time: Date.parse(run.createdAt),
      mentionRate: run.mentionRate,
      citationRate: run.citationRate,
      collected: t("aiVisibility.trend.collectedTooltip", {
        answered: formatNumber(run.coverage.answered),
        expected: formatNumber(run.coverage.expected),
      }),
    }));
  }, [formatNumber, t, trend]);
  return (
    <ChartContainer
      config={chartConfig}
      className="h-[220px]"
      aria-label={t("aiVisibility.trend.chartAriaLabel")}
    >
      <LineChart data={data} margin={{ left: 0, right: 12, top: 8, bottom: 0 }}>
        <ChartGrid />
        {/* Evenly spaced and centered, so a few runs fill the chart instead of
            crowding the end of the selected period. */}
        <ChartXAxis
          dataKey="time"
          scale="band"
          tickFormatter={(value: string | number) =>
            formatDate(value, { month: "short", day: "numeric" })
          }
        />
        <ChartYAxis
          domain={[0, 100]}
          ticks={[0, 25, 50, 75, 100]}
          tickFormatter={(value: number) => `${formatNumber(value)}%`}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(label) => {
                const point = data.find((item) => item.time === Number(label));
                return point
                  ? `${formatDateTime(point.time)} · ${point.collected}`
                  : "";
              }}
              valueFormatter={(value) => `${formatNumber(Number(value))}%`}
            />
          }
        />
        <Line
          type="monotone"
          dataKey="mentionRate"
          stroke="var(--color-mentionRate)"
          strokeWidth={2}
          dot={data.length < 40}
        />
        <Line
          type="monotone"
          dataKey="citationRate"
          stroke="var(--color-citationRate)"
          strokeWidth={2}
          dot={data.length < 40}
        />
      </LineChart>
    </ChartContainer>
  );
}
