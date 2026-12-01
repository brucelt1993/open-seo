import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { ExportMenu } from "@/client/components/ExportMenu";
import { QueryError } from "@/client/components/QueryState";
import { TablePagination } from "@/client/components/table/TablePagination";
import {
  DataTableFilterToggle,
  DataTableTabs,
} from "@/client/components/table/DataTableToolbar";
import { SkeletonTableRows } from "@/client/components/SkeletonPresets";
import { TabsTrigger } from "@/client/components/ui/tabs";
import { GoogleConnectionCard } from "@/client/features/integrations/GoogleConnectionCard";
import type { Report } from "@/client/features/search-performance/SearchPerformanceColumns";
import {
  DimensionTable,
  StrikingDistanceTable,
  type ExportTarget,
} from "@/client/features/search-performance/SearchPerformanceParts";
import type { DetailSelection } from "@/client/features/search-performance/searchPerformanceQueries";
import { useI18n } from "@/client/i18n";
import type { getSearchPerformanceTable } from "@/serverFunctions/searchPerformance";
import {
  SEARCH_PERFORMANCE_PAGE_SIZES,
  SEARCH_PERFORMANCE_TABS,
  type SearchPerformanceSearch,
  type SearchPerformanceTab,
  type SearchPerformanceTableDimension,
} from "@/types/schemas/search-performance";

/** The Queries or Pages tab body: loading, error with retry, reconnect, or the paged table. */
function DimensionSection({
  projectId,
  tableQuery,
  keyLabel,
  showPosition,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  isFiltered,
  onClearFilters,
  selectedKey,
  onSelect,
}: {
  projectId: string;
  tableQuery: UseQueryResult<
    Awaited<ReturnType<typeof getSearchPerformanceTable>>
  >;
  keyLabel: string;
  showPosition: boolean;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
  selectedKey: string | null;
  onSelect: (key: string) => void;
}) {
  const { t } = useI18n();
  if (tableQuery.isPending) {
    return <SkeletonTableRows className="p-4" />;
  }

  const error = tableQuery.isError ? (
    <div className="px-4 pt-4">
      <QueryError
        error={tableQuery.error}
        fallback={t("searchPerformance.page.loadError")}
        onRetry={() => void tableQuery.refetch()}
        isRetrying={tableQuery.isFetching}
      />
    </div>
  ) : null;

  const tableData = tableQuery.data;
  if (!tableData) return <div className="pb-4">{error}</div>;

  // The grant died after the report loaded as connected.
  if (!tableData.connected) {
    return (
      <div className="max-w-2xl p-4">
        <GoogleConnectionCard provider="gsc" projectId={projectId} />
      </div>
    );
  }

  const isPastEnd =
    page > 1 && tableData.rows.length === 0 && !tableQuery.isPlaceholderData;

  return (
    <>
      {error}
      <div className="p-4">
        <DimensionTable
          rows={tableData.rows}
          keyLabel={keyLabel}
          showPosition={showPosition}
          isFiltered={isFiltered}
          isPastEnd={isPastEnd}
          onClearFilters={onClearFilters}
          onFirstPage={() => onPageChange(1)}
          selectedKey={selectedKey}
          onSelect={onSelect}
        />
      </div>
      {!isPastEnd && (
        <TablePagination
          page={page}
          pageSize={pageSize}
          pageSizes={SEARCH_PERFORMANCE_PAGE_SIZES}
          totalCount={tableData.totalCount}
          hasNextPage={tableData.hasNextPage}
          isLoading={tableQuery.isFetching}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </>
  );
}

export function SearchPerformanceTableCard({
  projectId,
  report,
  isPlaceholderData,
  isWeb,
  tab,
  dimension,
  page,
  pageSize,
  showFilters,
  onToggleFilters,
  filtersPanel,
  textFilterCount,
  activeFilterCount,
  isExporting,
  onExport,
  onSearchChange,
  onResetFilters,
  tableQuery,
  selection,
  onSelect,
}: {
  projectId: string;
  report: Report;
  isPlaceholderData: boolean;
  isWeb: boolean;
  tab: SearchPerformanceTab;
  dimension: SearchPerformanceTableDimension;
  page: number;
  pageSize: number;
  showFilters: boolean;
  onToggleFilters: () => void;
  filtersPanel: ReactNode;
  textFilterCount: number;
  activeFilterCount: number;
  isExporting: boolean;
  onExport: (target: ExportTarget) => void;
  onSearchChange: (update: Partial<SearchPerformanceSearch>) => void;
  onResetFilters: () => void;
  tableQuery: UseQueryResult<
    Awaited<ReturnType<typeof getSearchPerformanceTable>>
  >;
  selection: DetailSelection | null;
  onSelect: (selection: DetailSelection) => void;
}) {
  const { t, formatNumber } = useI18n();
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <DataTableTabs
        value={tab}
        onValueChange={(value) => {
          const nextTab = SEARCH_PERFORMANCE_TABS.find(
            (item) => item === value,
          );
          if (nextTab) onSearchChange({ tab: nextTab, page: undefined });
        }}
        actions={
          <ExportMenu
            actions={["sheets", "csv"]}
            onExport={onExport}
            busy={isExporting}
            disabled={isPlaceholderData}
          />
        }
      >
        {isWeb ? (
          <>
            <TabsTrigger value="striking">
              {isPlaceholderData
                ? t("searchPerformance.tabs.striking")
                : t("searchPerformance.tabs.strikingCount", {
                    count: formatNumber(report.strikingDistance.length),
                  })}
            </TabsTrigger>
            <TabsTrigger value="queries">
              {t("searchPerformance.tabs.queries")}
            </TabsTrigger>
          </>
        ) : null}
        <TabsTrigger value="pages">
          {t("searchPerformance.tabs.pages")}
        </TabsTrigger>
      </DataTableTabs>
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
        <DataTableFilterToggle
          open={showFilters}
          activeCount={textFilterCount}
          onToggle={onToggleFilters}
        />
      </div>

      {showFilters ? filtersPanel : null}
      {isPlaceholderData ? (
        <div className="p-8 text-sm" role="status">
          {t("searchPerformance.page.loadingMatching")}
        </div>
      ) : tab === "striking" ? (
        <StrikingDistanceTable
          projectId={projectId}
          rows={report.strikingDistance}
          page={page}
          pageSize={pageSize}
          onPageChange={(nextPage) => onSearchChange({ page: nextPage })}
          onPageSizeChange={(size) => onSearchChange({ page: undefined, size })}
          isFiltered={activeFilterCount > 0}
          onClearFilters={onResetFilters}
        />
      ) : (
        <DimensionSection
          projectId={projectId}
          tableQuery={tableQuery}
          keyLabel={t(
            tab === "queries"
              ? "searchPerformance.table.columns.query"
              : "searchPerformance.table.columns.page",
          )}
          showPosition={isWeb}
          page={page}
          pageSize={pageSize}
          onPageChange={(nextPage) => onSearchChange({ page: nextPage })}
          onPageSizeChange={(size) => onSearchChange({ page: undefined, size })}
          isFiltered={activeFilterCount > 0}
          onClearFilters={onResetFilters}
          selectedKey={
            selection?.dimension === dimension ? selection.key : null
          }
          onSelect={(key) => onSelect({ dimension, key })}
        />
      )}
    </div>
  );
}
