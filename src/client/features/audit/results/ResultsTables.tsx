import { useMemo, useState, type ReactNode } from "react";
import {
  createColumnHelper,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { DataTable, useDataTable } from "@/client/components/table/DataTable";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import {
  extractPathname,
  LighthouseScoreBadge,
} from "@/client/features/audit/shared";
import type { AuditLighthouseRow } from "@/client/features/audit/results/types";
import {
  countActiveFilters,
  PerformanceFilterBar,
  ResultsTableToolbar,
} from "@/client/features/audit/results/AuditResultsTableFilters";
import {
  EMPTY_PERFORMANCE_FILTERS,
  filterPerformanceRows,
  isLighthouseFailure,
  type PerformanceFilters,
  type PerformanceRowData,
} from "@/client/features/audit/results/AuditResultsTableFilterLogic";
import {
  numericNullsLast,
  stringNullsLast,
} from "@/client/components/table/nullSafeSort";
import { type tSync, useI18n } from "@/client/i18n";

const performanceColumnHelper = createColumnHelper<PerformanceRowData>();

export function PerformanceTable({
  auditId,
  projectId,
  lighthouse,
  tabs,
}: {
  auditId: string;
  projectId: string;
  lighthouse: AuditLighthouseRow[];
  tabs: ReactNode;
}) {
  const { t, formatNumber } = useI18n();
  const [filters, setFilters] = useState<PerformanceFilters>(
    EMPTY_PERFORMANCE_FILTERS,
  );
  const [showFilters, setShowFilters] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([
    { id: "performanceScore", desc: false },
  ]);
  const rows = useMemo(
    () =>
      lighthouse.map((result) => ({
        ...result,
        pagePath: result.pageUrl ? extractPathname(result.pageUrl) : null,
      })),
    [lighthouse],
  );
  const filteredRows = useMemo(
    () => filterPerformanceRows(rows, filters),
    [filters, rows],
  );
  const activeFilterCount = countActiveFilters(
    filters,
    EMPTY_PERFORMANCE_FILTERS,
  );
  const columns = useMemo(
    () => buildPerformanceColumns({ auditId, projectId, t, formatNumber }),
    [auditId, projectId, t, formatNumber],
  );
  const table = useDataTable({
    data: filteredRows,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    withSorting: true,
  });

  const resetFilters = () => setFilters(EMPTY_PERFORMANCE_FILTERS);

  return (
    <DataTable
      table={table}
      empty={{ title: t("audit.results.performance.emptyTitle") }}
      isFiltered={activeFilterCount > 0}
      onClearFilters={resetFilters}
      toolbar={
        <>
          {tabs}
          <ResultsTableToolbar
            showFilters={showFilters}
            onToggle={() => setShowFilters((current) => !current)}
            activeFilterCount={activeFilterCount}
            resultCount={filteredRows.length}
            totalCount={rows.length}
          />
          {showFilters ? (
            <PerformanceFilterBar
              filters={filters}
              onChange={setFilters}
              activeFilterCount={activeFilterCount}
              onReset={resetFilters}
            />
          ) : null}
        </>
      }
    />
  );
}

function buildPerformanceColumns({
  auditId,
  projectId,
  t,
  formatNumber,
}: {
  auditId: string;
  projectId: string;
  t: typeof tSync;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
}): ColumnDef<PerformanceRowData>[] {
  return [
    performanceColumnHelper.accessor("pagePath", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.url")}
        />
      ),
      cell: ({ getValue }) => (
        <span className="text-xs">{getValue() ?? "-"}</span>
      ),
      sortingFn: stringNullsLast,
      meta: { cellClassName: "max-w-[180px] truncate" },
    }),
    performanceColumnHelper.accessor("strategy", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.device")}
        />
      ),
      cell: ({ getValue }) => {
        const strategy = getValue();
        const label =
          strategy === "desktop"
            ? t("audit.results.performance.devices.desktop")
            : strategy === "mobile"
              ? t("audit.results.performance.devices.mobile")
              : strategy;
        return <span className="text-xs">{label}</span>;
      },
    }),
    performanceColumnHelper.display({
      id: "status",
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.status")}
        />
      ),
      cell: ({ row }) => {
        const isFailed = isLighthouseFailure(row.original);
        const failureMessage =
          row.original.errorMessage ??
          t("audit.results.performance.noScoresError");
        return isFailed ? (
          <Badge variant="destructive" title={failureMessage}>
            {t("audit.results.performance.statusFailed")}
          </Badge>
        ) : (
          <Badge variant="success">
            {t("audit.results.performance.statusOk")}
          </Badge>
        );
      },
      enableSorting: true,
      sortingFn: (left, right) =>
        Number(isLighthouseFailure(left.original)) -
        Number(isLighthouseFailure(right.original)),
    }),
    performanceColumnHelper.accessor("performanceScore", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.perf")}
        />
      ),
      cell: ({ getValue }) => <LighthouseScoreBadge score={getValue()} />,
      sortingFn: numericNullsLast,
    }),
    performanceColumnHelper.accessor("accessibilityScore", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.a11y")}
        />
      ),
      cell: ({ getValue }) => <LighthouseScoreBadge score={getValue()} />,
      sortingFn: numericNullsLast,
    }),
    performanceColumnHelper.accessor("seoScore", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.seo")}
        />
      ),
      cell: ({ getValue }) => <LighthouseScoreBadge score={getValue()} />,
      sortingFn: numericNullsLast,
    }),
    performanceColumnHelper.accessor("lcpMs", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.lcp")}
        />
      ),
      cell: ({ getValue }) => {
        const value = getValue();
        return value ? (
          <span className="text-xs">
            {t("audit.units.seconds", {
              value: formatNumber(value / 1000, {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              }),
            })}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">-</span>
        );
      },
      sortingFn: numericNullsLast,
    }),
    performanceColumnHelper.accessor("cls", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.cls")}
        />
      ),
      cell: ({ getValue }) => {
        const value = getValue();
        return value != null ? (
          <span className="text-xs">
            {formatNumber(value, {
              minimumFractionDigits: 3,
              maximumFractionDigits: 3,
            })}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">-</span>
        );
      },
      sortingFn: numericNullsLast,
    }),
    performanceColumnHelper.accessor("inpMs", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.inp")}
        />
      ),
      cell: ({ getValue }) => {
        const value = getValue();
        return value ? (
          <span className="text-xs">
            {t("audit.units.ms", { value: formatNumber(Math.round(value)) })}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">-</span>
        );
      },
      sortingFn: numericNullsLast,
    }),
    performanceColumnHelper.accessor("ttfbMs", {
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("audit.results.performance.columns.ttfb")}
        />
      ),
      cell: ({ getValue }) => {
        const value = getValue();
        return value ? (
          <span className="text-xs">
            {t("audit.units.ms", { value: formatNumber(Math.round(value)) })}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground">-</span>
        );
      },
      sortingFn: numericNullsLast,
    }),
    performanceColumnHelper.display({
      id: "issues",
      header: () => t("audit.results.performance.columns.issues"),
      cell: ({ row }) =>
        row.original.r2Key && !isLighthouseFailure(row.original) ? (
          <Button
            size="xs"
            nativeButton={false}
            render={
              <Link
                to="/p/$projectId/audit/issues/$resultId"
                params={{ projectId, resultId: row.original.id }}
                search={{ auditId, category: "performance" }}
              />
            }
          >
            {t("audit.results.performance.viewIssues")}
          </Button>
        ) : (
          <span className="text-xs text-muted-foreground">-</span>
        ),
    }),
  ];
}
