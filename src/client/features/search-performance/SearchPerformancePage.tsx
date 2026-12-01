import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";
import { QueryError } from "@/client/components/QueryState";
import { PageHeader } from "@/client/components/PageHeader";
import { Button } from "@/client/components/ui/button";
import { GoogleConnectionCard } from "@/client/features/integrations/GoogleConnectionCard";
import { SearchPerformanceDetailSheet } from "@/client/features/search-performance/SearchPerformanceDetailSheet";
import { SearchPerformanceTableCard } from "@/client/features/search-performance/SearchPerformanceDimensionSection";
import { SearchPerformanceOverview } from "@/client/features/search-performance/SearchPerformanceOverview";
import { getDateRangeLabel } from "@/client/features/search-performance/SearchPerformanceSelects";
import { SearchPerformanceLoadingState } from "@/client/features/search-performance/SearchPerformanceLoadingState";
import { useI18n } from "@/client/i18n";
import {
  tableQueryOptions,
  type DetailSelection,
  type FilterInput,
} from "@/client/features/search-performance/searchPerformanceQueries";
import { SearchPerformanceFilterBar } from "@/client/features/search-performance/SearchPerformanceFilters";
import {
  SearchPerformanceTextFilters,
  textFilterSearch,
  type TextFilters,
} from "@/client/features/search-performance/SearchPerformanceTextFilters";
import {
  exportDimensionRows,
  exportStriking,
  type ExportTarget,
} from "@/client/features/search-performance/SearchPerformanceParts";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import {
  exportSearchPerformanceTable,
  getSearchPerformanceReport,
} from "@/serverFunctions/searchPerformance";
import {
  SEARCH_PERFORMANCE_DEFAULT_PAGE_SIZE,
  type SearchPerformanceSearch,
  type SearchPerformanceTab,
  type SearchPerformanceTableDimension,
} from "@/types/schemas/search-performance";

function tabDimension(
  tab: SearchPerformanceTab,
): SearchPerformanceTableDimension {
  return tab === "pages" ? "page" : "query";
}

function buildFilterInput({
  type = "web",
  range = "last_28_days",
  device,
  country,
  brand,
}: Pick<
  SearchPerformanceSearch,
  "type" | "range" | "device" | "country" | "brand"
>): FilterInput {
  return {
    searchType: type,
    dateRange: range,
    ...(device ? { device } : {}),
    ...(country ? { country } : {}),
    ...(brand ? { brand } : {}),
  };
}

export function SearchPerformancePage({
  projectId,
  search,
  onSearchChange,
}: {
  projectId: string;
  search: SearchPerformanceSearch;
  onSearchChange: (update: Partial<SearchPerformanceSearch>) => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { type, range, country } = search;
  // Discover and Google News report pages only, with no queries or position.
  const isWeb = (type ?? "web") === "web";
  // Google rejects a device filter on Discover, so ignore one left in the URL.
  const device = type === "discover" ? undefined : search.device;
  // Only web queries are split, and never under a query filter.
  const brand = isWeb && !search.queryText ? search.brand : undefined;
  const textFilters = useMemo<TextFilters>(
    () => ({
      pageFilter: search.pageText
        ? {
            operator: search.pageMatch ?? "contains",
            expression: search.pageText,
          }
        : undefined,
      queryFilter:
        search.queryText && isWeb
          ? {
              operator: search.queryMatch ?? "contains",
              expression: search.queryText,
            }
          : undefined,
    }),
    [
      search.pageText,
      search.pageMatch,
      search.queryText,
      search.queryMatch,
      isWeb,
    ],
  );
  const [showFilters, setShowFilters] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  // The query or page whose details are open beside the table.
  const [selection, setSelection] = useState<DetailSelection | null>(null);
  const textFilterCount =
    Number(Boolean(textFilters.pageFilter)) +
    Number(Boolean(textFilters.queryFilter));
  const activeFilterCount =
    textFilterCount +
    Number(!isWeb) +
    Number(Boolean(country)) +
    Number(Boolean(device)) +
    Number(Boolean(brand));
  const tab = isWeb ? (search.tab ?? "striking") : "pages";
  const page = search.page ?? 1;
  const pageSize = search.size ?? SEARCH_PERFORMANCE_DEFAULT_PAGE_SIZE;

  const filterInput = {
    ...buildFilterInput({ type, range, device, country, brand }),
    ...textFilters,
  };

  const reportQuery = useQuery({
    queryKey: ["searchPerformance", projectId, filterInput],
    queryFn: () =>
      getSearchPerformanceReport({ data: { projectId, ...filterInput } }),
    placeholderData: keepPreviousData,
  });
  const report = reportQuery.data;

  const isTableTab = tab === "queries" || tab === "pages";
  const dimension = tabDimension(tab);
  const tableQuery = useQuery({
    ...tableQueryOptions(projectId, dimension, page, pageSize, filterInput),
    enabled: report?.connected === true && isTableTab,
    // Hold the current rows while paging or filtering, but not across a tab
    // or project change: Query rows must not render under the Pages header.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === projectId &&
      previousQuery.queryKey[2] === dimension
        ? previous
        : undefined,
  });

  // Warm the Queries tab (first page) as soon as the report connects so the tab
  // opens instantly instead of showing a spinner. Free first-party GSC data.
  useEffect(() => {
    if (report?.connected !== true || !isWeb) return;
    void queryClient.prefetchQuery(
      tableQueryOptions(
        projectId,
        "query",
        1,
        SEARCH_PERFORMANCE_DEFAULT_PAGE_SIZE,
        {
          ...buildFilterInput({ type, range, device, country, brand }),
          ...textFilters,
        },
      ),
    );
  }, [
    report?.connected,
    isWeb,
    projectId,
    type,
    range,
    device,
    country,
    brand,
    textFilters,
    queryClient,
  ]);

  const handleExport = async (target: ExportTarget) => {
    if (!report?.connected || reportQuery.isPlaceholderData || isExporting)
      return;
    setIsExporting(true);
    try {
      if (tab === "striking") {
        await exportStriking(report, target, t);
        return;
      }
      const data = await exportSearchPerformanceTable({
        data: { projectId, dimension, ...filterInput },
      });
      await exportDimensionRows({
        dimension,
        rows: data.rows,
        range: report.range,
        target,
        showPosition: isWeb,
        t,
      });
    } catch (error) {
      toast.error(
        getStandardErrorMessage(error, t("searchPerformance.page.exportError")),
      );
    } finally {
      setIsExporting(false);
    }
  };

  const resetFilters = () =>
    onSearchChange({
      page: undefined,
      tab: isWeb ? search.tab : undefined,
      type: undefined,
      pageText: undefined,
      pageMatch: undefined,
      queryText: undefined,
      queryMatch: undefined,
      country: undefined,
      device: undefined,
      brand: undefined,
    });

  const reportError = (
    <QueryError
      error={reportQuery.error}
      fallback={t("searchPerformance.page.loadError")}
      onRetry={() => void reportQuery.refetch()}
      isRetrying={reportQuery.isFetching}
    />
  );

  const filterBar = (defaultOpen: boolean) => (
    <SearchPerformanceFilterBar
      search={search}
      report={report?.connected ? report : undefined}
      isFetching={reportQuery.isFetching}
      defaultOpen={defaultOpen}
      onSearchChange={onSearchChange}
    />
  );
  const filtersPanel = (
    <SearchPerformanceTextFilters
      // Remount on URL changes (back/forward) so the draft matches.
      key={JSON.stringify(textFilters)}
      value={textFilters}
      showQuery={isWeb}
      activeFilterCount={textFilterCount}
      onApply={(filters) => onSearchChange(textFilterSearch(filters))}
      onReset={() => onSearchChange(textFilterSearch({}))}
    />
  );

  return (
    <div className="overflow-auto px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-8">
      <div className="mx-auto max-w-7xl space-y-4">
        <PageHeader
          title={t("searchPerformance.page.title")}
          description={t("searchPerformance.page.description")}
          actions={
            report?.connected ? (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <Link
                    to="/p/$projectId/settings/integrations"
                    params={{ projectId }}
                  />
                }
              >
                <ArrowLeftRight data-icon="inline-start" />
                {t("searchPerformance.page.changeProperty")}
              </Button>
            ) : null
          }
        />

        {reportQuery.isPending ? (
          <SearchPerformanceLoadingState />
        ) : !report ? (
          <>
            {filterBar(true)}
            {filtersPanel}
            {reportError}
          </>
        ) : !report.connected ? (
          <div className="max-w-2xl">
            <GoogleConnectionCard
              provider="gsc"
              projectId={projectId}
              prominent
            />
          </div>
        ) : (
          <>
            {filterBar(false)}
            {reportQuery.isError ? reportError : null}
            <SearchPerformanceOverview
              projectId={projectId}
              report={report}
              filterInput={filterInput}
              isWeb={isWeb}
              isPlaceholderData={reportQuery.isPlaceholderData}
              onSelect={setSelection}
            />
            <SearchPerformanceTableCard
              projectId={projectId}
              report={report}
              isPlaceholderData={reportQuery.isPlaceholderData}
              isWeb={isWeb}
              tab={tab}
              dimension={dimension}
              page={page}
              pageSize={pageSize}
              showFilters={showFilters}
              onToggleFilters={() => setShowFilters((current) => !current)}
              filtersPanel={filtersPanel}
              textFilterCount={textFilterCount}
              activeFilterCount={activeFilterCount}
              isExporting={isExporting}
              onExport={(target) => void handleExport(target)}
              onSearchChange={onSearchChange}
              onResetFilters={resetFilters}
              tableQuery={tableQuery}
              selection={selection}
              onSelect={setSelection}
            />
            <SearchPerformanceDetailSheet
              projectId={projectId}
              selection={selection}
              filterInput={filterInput}
              isWeb={isWeb}
              periodLabel={getDateRangeLabel(range ?? "last_28_days", t)}
              onClose={() => setSelection(null)}
            />
          </>
        )}
      </div>
    </div>
  );
}
