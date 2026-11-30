import { useMemo, useState } from "react";
import type { ColumnDef, SortingState } from "@tanstack/react-table";
import { sort } from "remeda";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { DataTable, useDataTable } from "@/client/components/table/DataTable";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { RANK_TRACKING_HEADER_CLASS } from "@/client/features/rank-tracking/RankTrackingColumns";
import { useI18n } from "@/client/i18n";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";
import { isLocalScanActive, LocalScanStatus } from "@/shared/local-seo";
import type { getLocalTracker } from "@/serverFunctions/local-seo";

type TrackerData = Awaited<ReturnType<typeof getLocalTracker>>;
type KeywordRow = TrackerData["keywords"][number] & {
  latest: TrackerData["scans"][number] | undefined;
};

const NO_SORTING: SortingState = [];

/** A keyword's newest scan with results, or its newest scan. */
export function latestKeywordScan(
  scans: TrackerData["scans"],
  keywordId: string,
) {
  const keywordScans = scans.filter((scan) => scan.keywordId === keywordId);
  return (
    keywordScans.find((scan) => (scan.summary?.completed ?? 0) > 0) ??
    keywordScans[0]
  );
}

export function LocalKeywordsTable({
  data,
  history,
  selectedKeywordId,
  selectedScanId,
  onSelect,
  onManage,
}: {
  data: TrackerData;
  history: boolean;
  selectedKeywordId?: string;
  selectedScanId?: string;
  onSelect: (keywordId: string, scanId?: string) => void;
  onManage: () => void;
}) {
  const { t, formatNumber, formatDateTime } = useI18n();
  const { keywords, scans, checks } = data;
  const [sorting, setSorting] = useState<SortingState>([
    { id: "keyword", desc: false },
  ]);
  const rows = useMemo(
    () =>
      keywords.map((keyword) => ({
        ...keyword,
        latest: latestKeywordScan(scans, keyword.id),
      })),
    [keywords, scans],
  );
  const columns = useMemo<ColumnDef<KeywordRow>[]>(() => {
    const keywordLabel = t("localSeo.table.columns.keyword");
    const keywordColumn: ColumnDef<KeywordRow> = {
      id: "keyword",
      accessorKey: "keyword",
      header: ({ column }) =>
        history ? (
          keywordLabel
        ) : (
          <SortableHeader
            column={column}
            label={keywordLabel}
            className={RANK_TRACKING_HEADER_CLASS}
          />
        ),
      meta: { headerClassName: "w-1/3 min-w-48", cellClassName: "font-medium" },
      cell: ({ row }) => (
        <button
          type="button"
          className="text-left font-medium decoration-dotted underline-offset-2 hover:underline"
          aria-pressed={row.id === selectedKeywordId}
          title={t("localSeo.table.viewMapTitle")}
          onClick={(event) => {
            event.stopPropagation();
            onSelect(row.id);
          }}
        >
          {row.original.keyword}
        </button>
      ),
    };
    if (history)
      return [
        keywordColumn,
        ...sort(
          checks.filter((check) => !isLocalScanActive(check.status)),
          (a, b) => a.createdAt.localeCompare(b.createdAt),
        ).map(
          (check): ColumnDef<KeywordRow> => ({
            id: check.id,
            header: () => {
              const checkedAt = parseDbTimestamp(check.createdAt);
              return (
                <span title={formatDateTime(checkedAt)}>
                  {formatDateTime(checkedAt, {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              );
            },
            meta: {
              headerClassName: "min-w-36 text-right",
              cellClassName: "text-right",
            },
            cell: ({ row }) => {
              const scan = scans.find(
                (candidate) =>
                  candidate.checkId === check.id &&
                  candidate.keywordId === row.id,
              );
              if (!scan)
                return <span className="text-muted-foreground">—</span>;
              return (
                <button
                  type="button"
                  className="font-mono text-xs decoration-dotted underline-offset-2 hover:underline aria-pressed:text-primary"
                  aria-pressed={scan.id === selectedScanId}
                  title={t("localSeo.table.viewHistoricalMapTitle", {
                    keyword: row.original.keyword,
                    time: formatDateTime(parseDbTimestamp(check.createdAt)),
                  })}
                  onClick={(event) => {
                    event.stopPropagation();
                    onSelect(row.id, scan.id);
                  }}
                >
                  {scan.status === LocalScanStatus.Failed
                    ? t("localSeo.table.failedCell")
                    : scan.summary?.averageRank != null
                      ? formatNumber(scan.summary.averageRank)
                      : "—"}
                </button>
              );
            },
          }),
        ),
      ];
    return [
      keywordColumn,
      {
        id: "averageRank",
        accessorFn: (row) => row.latest?.summary?.averageRank ?? undefined,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("localSeo.table.columns.averageRank")}
            className={RANK_TRACKING_HEADER_CLASS}
          />
        ),
        cell: ({ row }) =>
          row.original.latest?.summary?.averageRank != null
            ? formatNumber(row.original.latest.summary.averageRank)
            : "—",
        meta: { cellClassName: "font-mono text-xs" },
        sortUndefined: "last",
      },
      {
        id: "top3Percent",
        accessorFn: (row) => row.latest?.summary?.top3Percent ?? undefined,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("localSeo.table.columns.top3Coverage")}
            className={RANK_TRACKING_HEADER_CLASS}
          />
        ),
        cell: ({ row }) =>
          row.original.latest?.summary?.top3Percent == null
            ? "—"
            : `${formatNumber(row.original.latest.summary.top3Percent)}%`,
        meta: { cellClassName: "font-mono text-xs" },
        sortUndefined: "last",
      },
      {
        id: "pointsFound",
        accessorFn: (row) => row.latest?.summary?.found,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("localSeo.table.columns.pointsFound")}
            className={RANK_TRACKING_HEADER_CLASS}
          />
        ),
        cell: ({ row }) =>
          row.original.latest?.summary
            ? `${formatNumber(row.original.latest.summary.found)}/${formatNumber(row.original.latest.summary.completed)}`
            : "—",
        meta: { cellClassName: "font-mono text-xs" },
        sortUndefined: "last",
      },
      {
        id: "lastChecked",
        accessorFn: (row) => row.latest?.createdAt,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("localSeo.table.columns.lastChecked")}
            className={RANK_TRACKING_HEADER_CLASS}
          />
        ),
        cell: ({ row }) => <LastChecked scan={row.original.latest} />,
        meta: { cellClassName: "text-xs text-muted-foreground" },
        sortUndefined: "last",
      },
    ];
  }, [
    history,
    checks,
    scans,
    onSelect,
    selectedKeywordId,
    selectedScanId,
    t,
    formatNumber,
    formatDateTime,
  ]);
  const table = useDataTable({
    data: rows,
    columns,
    state: { sorting: history ? NO_SORTING : sorting },
    onSortingChange: setSorting,
    withSorting: true,
    enableSortingRemoval: false,
    getRowId: (row) => row.id,
  });
  return (
    <DataTable
      table={table}
      activeRowId={selectedKeywordId}
      onRowClick={(row) => onSelect(row.id)}
      empty={{
        title: t("localSeo.table.emptyTitle"),
        description: t("localSeo.table.emptyDescription"),
        action: (
          <Button size="sm" onClick={onManage}>
            {t("localSeo.table.addKeywords")}
          </Button>
        ),
      }}
    />
  );
}

const SCAN_STATUS_KEY = {
  [LocalScanStatus.Queued]: "localSeo.table.status.queued",
  [LocalScanStatus.Running]: "localSeo.table.status.running",
  [LocalScanStatus.Partial]: "localSeo.table.status.partial",
  [LocalScanStatus.Failed]: "localSeo.table.status.failed",
} as const;

function LastChecked({ scan }: { scan: KeywordRow["latest"] }) {
  const { t, formatDateTime } = useI18n();
  if (!scan) return t("localSeo.table.notChecked");
  return (
    <span className="flex flex-wrap items-center gap-2">
      {formatDateTime(parseDbTimestamp(scan.createdAt))}
      {scan.status !== LocalScanStatus.Completed && (
        <Badge
          variant={
            scan.status === LocalScanStatus.Failed ? "destructive" : "secondary"
          }
        >
          {t(SCAN_STATUS_KEY[scan.status])}
        </Badge>
      )}
    </span>
  );
}
