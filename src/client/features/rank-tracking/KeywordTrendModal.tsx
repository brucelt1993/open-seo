import { useMemo, useState } from "react";
import { Copy, Download, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { QueryState } from "@/client/components/QueryState";
import { Skeleton } from "@/client/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { buildCsv } from "@/client/lib/csv";
import { exportRows } from "@/client/lib/exportRows";
import { captureClientEvent } from "@/client/lib/posthog";
import { getRankKeywordHistory } from "@/serverFunctions/rank-tracking";
import { useI18n } from "@/client/i18n";
import { googleSerpUrl } from "@/shared/google-serp-url";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";
import {
  DEVICE_COLOR,
  buildChartData,
  buildHistoryRows,
  deriveDevices,
  deviceLabel,
  historyExportRow,
  slugify,
} from "./keywordTrendData";
import { formatRankTrackingLocation } from "./rankTrackingLabels";
import { DeviceRankCell } from "./RankTrackingTableParts";
import {
  RankTrendChart,
  TrendEmptyState,
  TrendRangeToggle,
  type TrendSeries,
} from "./RankTrackingTrendChart";

export interface KeywordTrendTarget {
  trackingKeywordId: string;
  keyword: string;
}

export function KeywordTrendModal({
  target,
  projectId,
  configId,
  domain,
  locationCode,
  languageCode,
  locationName,
  serpDepth,
  onClose,
}: {
  target: KeywordTrendTarget;
  projectId: string;
  configId: string;
  domain: string;
  locationCode: number;
  languageCode: string;
  locationName?: string;
  serpDepth: number;
  onClose: () => void;
}) {
  const { t, locale, formatDate, formatCountryName } = useI18n();
  const [sinceDays, setSinceDays] = useState(730);

  const historyQuery = useQuery({
    queryKey: [
      "rankKeywordHistory",
      projectId,
      configId,
      target.trackingKeywordId,
      sinceDays,
    ],
    queryFn: () =>
      getRankKeywordHistory({
        data: {
          projectId,
          configId,
          trackingKeywordId: target.trackingKeywordId,
          sinceDays,
        },
      }),
  });
  const history = historyQuery.data;

  const points = useMemo(() => history ?? [], [history]);
  const devices = useMemo(() => deriveDevices(points), [points]);

  // A single run yields one point per device, so for a both-devices config
  // `points.length` is 2 after one check. The trend only fills in once any one
  // device has 2+ checks, so gate the empty state on the per-device count.
  const maxPerDevice = useMemo(
    () =>
      devices.length === 0
        ? 0
        : Math.max(
            ...devices.map((d) => points.filter((p) => p.device === d).length),
          ),
    [points, devices],
  );

  const series: TrendSeries[] = devices.map((device) => ({
    dataKey: device,
    name: deviceLabel(device, t),
    color: DEVICE_COLOR[device],
    strokeDasharray: "4 3",
  }));

  const chartData = useMemo(
    () => buildChartData(points, serpDepth),
    [points, serpDepth],
  );

  // Keys ("<ts>:<device>") whose plotted point sits in the bottom band because
  // the real position was null — so the tooltip can say "Not found"
  // unambiguously even when a genuine position equals serpDepth.
  const bottomBandKeys = useMemo(() => {
    const keys = new Set<string>();
    for (const p of points) {
      if (p.position === null) {
        keys.add(`${parseDbTimestamp(p.checkedAt).getTime()}:${p.device}`);
      }
    }
    return keys;
  }, [points]);

  const historyRows = useMemo(() => buildHistoryRows(points), [points]);
  const historyHeaders = useMemo(
    () => [
      t("rankTracking.trendModal.export.dateUtc"),
      t("rankTracking.trendModal.export.device"),
      t("rankTracking.trendModal.export.position"),
      t("rankTracking.trendModal.export.change"),
    ],
    [t],
  );

  const handleCopy = () => {
    void navigator.clipboard.writeText(
      buildCsv(
        historyHeaders,
        historyRows.map((row) => historyExportRow(row, t)),
      ),
    );
    toast.success(t("rankTracking.trendModal.copiedToast"));
    captureClientEvent("rank_tracking:keyword_trend_copy");
  };

  const handleExport = () => {
    void exportRows({
      format: "csv",
      feature: "rank_tracking_keyword_trend",
      headers: historyHeaders,
      rows: historyRows.map((row) => historyExportRow(row, t)),
      filename: `rank-history-${slugify(target.keyword)}`,
    });
    captureClientEvent("rank_tracking:keyword_trend_export");
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-3xl">
        <DialogHeader className="flex-row items-start justify-between gap-3">
          <div className="space-y-1">
            <DialogTitle>{target.keyword}</DialogTitle>
            <DialogDescription className="text-xs">
              {t("rankTracking.trendModal.subtitle", {
                domain,
                location: formatRankTrackingLocation(
                  locationCode,
                  locationName,
                  locale,
                  formatCountryName,
                ),
              })}
            </DialogDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              title={t("rankTracking.trendModal.openOnGoogleTitle")}
              render={
                <a
                  href={googleSerpUrl(target.keyword, {
                    locationCode,
                    languageCode,
                    locationName,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              <ExternalLink data-icon="inline-start" />
              {t("rankTracking.trendModal.openOnGoogle")}
            </Button>
            <TrendRangeToggle value={sinceDays} onChange={setSinceDays} />
          </div>
        </DialogHeader>

        <QueryState
          query={historyQuery}
          errorFallback={t("rankTracking.trendModal.loadError")}
          loading={<Skeleton className="h-56 w-full" />}
        >
          {() =>
            maxPerDevice <= 1 ? (
              <TrendEmptyState checks={maxPerDevice} />
            ) : (
              <>
                <RankTrendChart
                  data={chartData}
                  series={series}
                  serpDepth={serpDepth}
                  showBottomBand
                  valueFormatter={(value, item) => {
                    // The payload is the chart row, typed `any` upstream.
                    const row: unknown = item.payload;
                    const checkedAt =
                      typeof row === "object" &&
                      row !== null &&
                      "checkedAt" in row
                        ? row.checkedAt
                        : undefined;
                    return typeof checkedAt === "number" &&
                      typeof item.dataKey === "string" &&
                      bottomBandKeys.has(`${checkedAt}:${item.dataKey}`) ? (
                      <span className="font-normal text-muted-foreground">
                        {t("rankTracking.trendModal.notFound")}
                      </span>
                    ) : (
                      String(value)
                    );
                  }}
                />

                <div className="flex items-center justify-end gap-2">
                  <Button variant="ghost" size="xs" onClick={handleCopy}>
                    <Copy data-icon="inline-start" />
                    {t("common.actions.copy")}
                  </Button>
                  <Button variant="ghost" size="xs" onClick={handleExport}>
                    <Download data-icon="inline-start" />
                    {t("common.actions.exportCsv")}
                  </Button>
                </div>

                <div className="overflow-hidden rounded-lg border border-border">
                  <Table containerClassName="max-h-64">
                    <TableHeader className="sticky top-0 z-10 bg-popover">
                      <TableRow>
                        <TableHead>
                          {t("rankTracking.trendModal.columns.date")}
                        </TableHead>
                        {devices.length > 1 && (
                          <TableHead>
                            {t("rankTracking.trendModal.columns.device")}
                          </TableHead>
                        )}
                        <TableHead>
                          {t("rankTracking.trendModal.columns.position")}
                        </TableHead>
                        <TableHead>
                          {t("rankTracking.trendModal.columns.change")}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {historyRows.map((r, idx) => {
                        // No prior ranking to compare against (first check, or the
                        // previous check was unranked): show the lone position as a
                        // centered neutral pill so it doesn't look like a stray number
                        // next to the "before → after" rows.
                        const noPrevious =
                          r.position !== null && r.previousPosition === null;
                        return (
                          <TableRow key={`${r.device}-${r.checkedAt}-${idx}`}>
                            <TableCell className="text-xs whitespace-nowrap">
                              {formatDate(parseDbTimestamp(r.checkedAt))}
                            </TableCell>
                            {devices.length > 1 && (
                              <TableCell className="text-xs">
                                {deviceLabel(r.device, t)}
                              </TableCell>
                            )}
                            <TableCell>
                              {r.position === null ? (
                                <Tooltip>
                                  <TooltipTrigger
                                    delay={150}
                                    render={
                                      <span className="cursor-help text-xs text-muted-foreground underline decoration-dotted underline-offset-2" />
                                    }
                                  >
                                    {t("rankTracking.trendModal.notFound")}
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    {t(
                                      "rankTracking.trendModal.notFoundTooltip",
                                    )}
                                  </TooltipContent>
                                </Tooltip>
                              ) : (
                                <span className="font-mono text-sm">
                                  {r.position}
                                </span>
                              )}
                            </TableCell>
                            <TableCell>
                              {noPrevious ? (
                                // Invisible placeholders matching the "before → after"
                                // layout so the lone pill lines up under the position
                                // badge column instead of floating.
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-6" aria-hidden />
                                  <span aria-hidden className="opacity-0">
                                    →
                                  </span>
                                  <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs font-semibold text-muted-foreground">
                                    {r.position}
                                  </span>
                                </span>
                              ) : (
                                <DeviceRankCell
                                  result={{
                                    position: r.position,
                                    previousPosition: r.previousPosition,
                                    rankingUrl: null,
                                    serpFeatures: [],
                                    checkedAt: r.checkedAt,
                                  }}
                                />
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </>
            )
          }
        </QueryState>

        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
