import { MetricsTable } from "@/client/components/MetricsTable";
import { useMemo, type ReactNode } from "react";
import type {
  AuditLighthouseRow,
  AuditResultsData,
} from "@/client/features/audit/results/types";
import { isLighthouseFailure } from "@/client/features/audit/results/AuditResultsTableFilterLogic";
import { resolveIssueSeverity } from "@/client/features/audit/results/IssuesView";
import {
  SCORE_TEXT_CLASS,
  scoreTone,
  SEVERITY_LABEL_KEYS,
  SeverityBadge,
} from "@/client/features/audit/shared";
import { useI18n } from "@/client/i18n";

interface LighthouseSummary {
  failed: number;
  avgPerformance: number | null;
  avgSeo: number | null;
  avgAccessibility: number | null;
}

export function useLighthouseSummary(
  lighthouse: AuditLighthouseRow[],
): LighthouseSummary {
  return useMemo(() => {
    const failed = lighthouse.filter((row) => isLighthouseFailure(row)).length;
    const successful = lighthouse.filter((row) => !isLighthouseFailure(row));
    const averageScore = (
      key: "performanceScore" | "seoScore" | "accessibilityScore",
    ) => {
      const values = successful
        .map((row) => row[key])
        .filter((value): value is number => value != null);
      if (values.length === 0) return null;
      const total = values.reduce((sum, value) => sum + value, 0);
      return Math.round(total / values.length);
    };

    return {
      failed,
      avgPerformance: averageScore("performanceScore"),
      avgSeo: averageScore("seoScore"),
      avgAccessibility: averageScore("accessibilityScore"),
    };
  }, [lighthouse]);
}

interface StatItem {
  label: string;
  value: string;
  valueClass?: string;
  sub?: ReactNode;
}

export function StatsStrip({
  pagesCrawled,
  issueCount,
  issueGroups,
  totalLighthouse,
  averageResponseMs,
  lighthouseSummary,
}: {
  pagesCrawled: number;
  issueCount: number;
  issueGroups: AuditResultsData["issueGroups"];
  totalLighthouse: number;
  averageResponseMs: number;
  lighthouseSummary: LighthouseSummary;
}) {
  const { t, formatNumber } = useI18n();
  const severityCounts = useMemo(() => {
    const counts = { critical: 0, warning: 0, info: 0 };
    for (const group of issueGroups) {
      counts[resolveIssueSeverity(group)] += group.count;
    }
    return counts;
  }, [issueGroups]);

  const items: StatItem[] = [
    {
      label: t("audit.results.stats.pagesCrawled"),
      value: formatNumber(pagesCrawled),
    },
    {
      label: t("audit.results.stats.issuesFound"),
      value: formatNumber(issueCount),
      valueClass: issueCount === 0 ? "text-success" : "",
      sub: issueCount > 0 && (
        <span className="flex flex-wrap items-center gap-1">
          {(["critical", "warning", "info"] as const).map((severity) =>
            severityCounts[severity] > 0 ? (
              <SeverityBadge
                key={severity}
                severity={severity}
                title={t(SEVERITY_LABEL_KEYS[severity])}
              >
                {t(SEVERITY_LABEL_KEYS[severity])}{" "}
                {formatNumber(severityCounts[severity])}
              </SeverityBadge>
            ) : null,
          )}
        </span>
      ),
    },
    {
      label: t("audit.results.stats.avgResponseTime"),
      value: t("audit.units.ms", { value: formatNumber(averageResponseMs) }),
    },
  ];

  if (totalLighthouse > 0) {
    items.push(
      {
        label: t("audit.results.stats.lighthouseTests"),
        value: formatNumber(totalLighthouse),
      },
      {
        label: t("audit.results.stats.lighthousePerformance"),
        value:
          lighthouseSummary.avgPerformance == null
            ? "-"
            : formatNumber(lighthouseSummary.avgPerformance),
        valueClass: scoreClass(lighthouseSummary.avgPerformance),
      },
      {
        label: t("audit.results.stats.lighthouseSeo"),
        value:
          lighthouseSummary.avgSeo == null
            ? "-"
            : formatNumber(lighthouseSummary.avgSeo),
        valueClass: scoreClass(lighthouseSummary.avgSeo),
      },
      {
        label: t("audit.results.stats.lighthouseAccessibility"),
        value:
          lighthouseSummary.avgAccessibility == null
            ? "-"
            : formatNumber(lighthouseSummary.avgAccessibility),
        valueClass: scoreClass(lighthouseSummary.avgAccessibility),
      },
      {
        label: t("audit.results.stats.lighthouseFailures"),
        value: formatNumber(lighthouseSummary.failed),
        valueClass:
          lighthouseSummary.failed > 0 ? "text-destructive" : "text-success",
      },
    );
  }

  return (
    <div className="w-full max-w-xl rounded-lg border border-border bg-card p-3">
      <MetricsTable
        rows={items.map((item) => ({
          label: (
            <div className="flex flex-wrap items-center gap-2">
              {item.label}
              {item.sub || null}
            </div>
          ),
          value: <span className={item.valueClass}>{item.value}</span>,
        }))}
      />
    </div>
  );
}

function scoreClass(score: number | null) {
  const tone = scoreTone(score);
  return tone ? SCORE_TEXT_CLASS[tone] : "";
}
