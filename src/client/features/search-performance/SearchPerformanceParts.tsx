import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import {
  DataTable,
  useDataTable,
  useSelectionAnchor,
} from "@/client/components/table/DataTable";
import {
  TableBulkActionBar,
  TableBulkActionButton,
} from "@/client/components/table/TableBulkActionBar";
import { TablePagination } from "@/client/components/table/TablePagination";
import { Button } from "@/client/components/ui/button";
import {
  buildDimensionColumns,
  buildStrikingColumns,
  type Report,
  type SearchPerformanceTableRow,
} from "@/client/features/search-performance/SearchPerformanceColumns";
import { pluralKey, tSync, useI18n } from "@/client/i18n";
import { normalizeExportValue, type CsvValue } from "@/client/lib/csv";
import { exportRows } from "@/client/lib/exportRows";
import { captureClientEvent } from "@/client/lib/posthog";
import {
  SEARCH_PERFORMANCE_PAGE_SIZES,
  type SearchPerformanceTableDimension,
} from "@/types/schemas/search-performance";
import { saveKeywords } from "@/serverFunctions/keywords";
import { TrackRankingsMenu } from "./TrackRankingsMenu";

export type ExportTarget = "csv" | "sheets";

type ExportTable = { filename: string; headers: string[]; rows: CsvValue[][] };

function strikingExportTable(report: Report, t: typeof tSync): ExportTable {
  const stamp = `${report.range.startDate}-to-${report.range.endDate}`;
  return {
    filename: `search-performance-striking-distance-${stamp}`,
    headers: [
      t("searchPerformance.export.query"),
      t("searchPerformance.export.page"),
      t("searchPerformance.export.impressions"),
      t("searchPerformance.export.clicks"),
      t("searchPerformance.export.position"),
    ],
    rows: report.strikingDistance.map((row) => [
      row.query,
      row.page,
      row.impressions,
      row.clicks,
      row.position,
    ]),
  };
}

type ExportRow = Omit<SearchPerformanceTableRow, "prevClicks">;

function dimensionExportTable(
  dimension: SearchPerformanceTableDimension,
  rows: ExportRow[],
  stamp: string,
  showPosition: boolean,
  t: typeof tSync,
): ExportTable {
  const isPage = dimension === "page";
  return {
    filename: `search-performance-${isPage ? "pages" : "queries"}-${stamp}`,
    headers: [
      t(
        isPage
          ? "searchPerformance.export.page"
          : "searchPerformance.export.query",
      ),
      t("searchPerformance.export.clicks"),
      t("searchPerformance.export.impressions"),
      t("searchPerformance.export.ctrPercent"),
      ...(showPosition ? [t("searchPerformance.export.position")] : []),
    ],
    rows: rows.map((row) => [
      row.key,
      row.clicks,
      row.impressions,
      // CTR is a 0-1 ratio; exports keep two decimals, which would turn 0.0234
      // into 0.02. As a percentage the same precision reads 2.34.
      Math.round(row.ctr * 10_000) / 100,
      ...(showPosition ? [row.position] : []),
    ]),
  };
}

function runExport(table: ExportTable, target: ExportTarget): Promise<void> {
  return exportRows({
    format: target,
    feature: "search_performance",
    ...table,
  });
}

export function exportStriking(
  report: Report,
  target: ExportTarget,
  t: typeof tSync = tSync,
): Promise<void> {
  return runExport(strikingExportTable(report, t), target);
}

/** Export the full queries/pages dataset (fetched separately, not the visible
 *  page) so pagination never truncates a download. */
export function exportDimensionRows({
  dimension,
  rows,
  range,
  target,
  showPosition,
  t = tSync,
}: {
  dimension: SearchPerformanceTableDimension;
  rows: ExportRow[];
  range: Report["range"];
  target: ExportTarget;
  showPosition: boolean;
  t?: typeof tSync;
}): Promise<void> {
  const stamp = `${range.startDate}-to-${range.endDate}`;
  return runExport(
    dimensionExportTable(dimension, rows, stamp, showPosition, t),
    target,
  );
}

export function DimensionTable({
  rows,
  keyLabel,
  showPosition,
  isFiltered,
  isPastEnd,
  onClearFilters,
  onFirstPage,
  selectedKey,
  onSelect,
}: {
  rows: SearchPerformanceTableRow[];
  keyLabel: string;
  showPosition: boolean;
  isFiltered: boolean;
  isPastEnd: boolean;
  onClearFilters: () => void;
  onFirstPage: () => void;
  /** The row whose details are open. */
  selectedKey: string | null;
  onSelect: (key: string) => void;
}) {
  const { t, locale } = useI18n();
  const columns = useMemo(
    () => buildDimensionColumns(keyLabel, showPosition, t, locale),
    [keyLabel, showPosition, t, locale],
  );
  const table = useDataTable({
    data: rows,
    columns,
    withSorting: true,
    getRowId: (row) => row.key,
    initialState: { sorting: [{ id: "clicks", desc: true }] },
  });
  return (
    <DataTable
      table={table}
      onRowClick={(row) => onSelect(row.original.key)}
      activeRowId={selectedKey ?? undefined}
      isFiltered={isFiltered && !isPastEnd}
      onClearFilters={onClearFilters}
      empty={
        isPastEnd
          ? {
              title: t("searchPerformance.table.pastEndTitle"),
              description: t("searchPerformance.table.pastEndDescription"),
              action: (
                <Button variant="outline" size="sm" onClick={onFirstPage}>
                  {t("searchPerformance.table.goToFirstPage")}
                </Button>
              ),
            }
          : {
              title: t("searchPerformance.table.emptyTitle"),
              description: t("searchPerformance.table.emptyDescription"),
            }
      }
    />
  );
}

/** Saves Search Console queries to the project's saved keywords. */
export function useSaveQueriesAsKeywords(
  projectId: string,
  onSaved?: () => void,
) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (keywords: string[]) =>
      saveKeywords({ data: { projectId, keywords } }),
    onSuccess: (_result, keywords) => {
      captureClientEvent("keyword:save", {
        source_feature: "search_performance",
        keyword_count: keywords.length,
      });
      void queryClient.invalidateQueries({
        queryKey: ["savedKeywords", projectId],
      });
      toast.success(
        t(
          pluralKey(
            keywords.length,
            "searchPerformance.striking.savedOne",
            "searchPerformance.striking.savedOther",
          ),
          { count: formatNumber(keywords.length) },
        ),
      );
      onSaved?.();
    },
  });
}

export function StrikingDistanceTable({
  projectId,
  rows,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  isFiltered,
  onClearFilters,
}: {
  projectId: string;
  rows: Report["strikingDistance"];
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
}) {
  const { t, locale, formatNumber } = useI18n();
  const anchorRef = useSelectionAnchor();
  const [rowSelection, setRowSelection] = useState({});
  const columns = useMemo(
    () => buildStrikingColumns(anchorRef, t, locale),
    [anchorRef, t, locale],
  );
  const table = useDataTable({
    data: rows,
    columns,
    withSorting: true,
    withPagination: true,
    enableRowSelection: true,
    state: { rowSelection, pagination: { pageIndex: page - 1, pageSize } },
    onRowSelectionChange: setRowSelection,
    // The server collapses each query to its top page, so queries are unique.
    getRowId: (row) => row.query,
    initialState: {
      sorting: [{ id: "impressions", desc: true }],
    },
  });
  const isPastEnd = page > 1 && table.getRowModel().rows.length === 0;

  const selectedQueries = table
    .getSelectedRowModel()
    .rows.map((row) => row.original.query);

  const copyKeywords = async () => {
    try {
      // Sanitize against spreadsheet formula injection: GSC query strings are
      // untrusted and may begin with =, +, -, @, etc. See @/client/lib/csv.
      const text = selectedQueries
        .map((query) => normalizeExportValue(query))
        .join("\n");
      await navigator.clipboard.writeText(text);
      toast.success(
        t(
          pluralKey(
            selectedQueries.length,
            "searchPerformance.striking.copiedOne",
            "searchPerformance.striking.copiedOther",
          ),
          { count: formatNumber(selectedQueries.length) },
        ),
      );
    } catch {
      toast.error(t("common.errors.copyFailed"));
    }
  };

  const save = useSaveQueriesAsKeywords(projectId, () => setRowSelection({}));

  return (
    <>
      <div className="p-4">
        <p className="mb-3 text-sm text-muted-foreground">
          {t("searchPerformance.striking.description")}
        </p>
        <DataTable
          table={table}
          isFiltered={isFiltered && !isPastEnd}
          onClearFilters={onClearFilters}
          empty={
            isPastEnd
              ? {
                  title: t("searchPerformance.table.pastEndTitle"),
                  description: t("searchPerformance.table.pastEndDescription"),
                  action: (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onPageChange(1)}
                    >
                      {t("searchPerformance.table.goToFirstPage")}
                    </Button>
                  ),
                }
              : {
                  title: t("searchPerformance.striking.emptyTitle"),
                  description: t("searchPerformance.striking.emptyDescription"),
                }
          }
        />
      </div>
      {!isPastEnd && rows.length > 0 && (
        <TablePagination
          page={page}
          pageSize={pageSize}
          pageSizes={SEARCH_PERFORMANCE_PAGE_SIZES}
          totalCount={rows.length}
          hasNextPage={table.getCanNextPage()}
          isLoading={false}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
      <TableBulkActionBar
        selectedCount={selectedQueries.length}
        selectedLabel={t(
          pluralKey(
            selectedQueries.length,
            "searchPerformance.striking.selectedQueryOne",
            "searchPerformance.striking.selectedQueryOther",
          ),
        )}
        onClear={() => setRowSelection({})}
        actions={
          <div className="flex items-center gap-1 px-1.5">
            <TableBulkActionButton
              icon={<Copy className="size-3.5" />}
              onClick={() => void copyKeywords()}
            >
              {t("searchPerformance.striking.copyKeywords")}
            </TableBulkActionButton>
            <TableBulkActionButton
              icon={
                save.isPending ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Save className="size-3.5" />
                )
              }
              onClick={() => save.mutate(selectedQueries)}
              disabled={save.isPending}
            >
              {t("searchPerformance.striking.saveAsKeywords")}
            </TableBulkActionButton>
            <TrackRankingsMenu
              projectId={projectId}
              queries={selectedQueries}
              onAdded={() => setRowSelection({})}
            />
          </div>
        }
      />
    </>
  );
}
