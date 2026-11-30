import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Download, Save, Sheet } from "lucide-react";
import {
  TableBulkActionBar,
  TableBulkActionButton,
  TableBulkExportMenu,
} from "@/client/components/table/TableBulkActionBar";
import { QueryError } from "@/client/components/QueryState";
import { TablePagination } from "@/client/components/table/TablePagination";
import { DomainPageLink } from "@/client/features/domain/components/DomainPageLink";
import { DomainKeywordsTable } from "@/client/features/domain/components/DomainKeywordsTable";
import { DomainFilterPanel } from "@/client/features/domain/components/DomainFilterPanel";
import { DomainTableToolbar } from "@/client/features/domain/components/DomainTableToolbar";
import { saveSelectedKeywords } from "@/client/features/domain/domainActions";
import {
  KEYWORD_FILTER_FIELDS,
  buildKeywordsSearchUpdate,
  countKeywordFilterConditions,
} from "@/client/features/domain/domainFilterUtils";
import { useDomainKeywordsQuery } from "@/client/features/domain/hooks/useDomainKeywordsQuery";
import { useSaveKeywordsMutation } from "@/client/features/domain/mutations";
import { useDomainKeywordFilterPreferences } from "@/client/features/domain/useDomainFilterPreferences";
import {
  EMPTY_DOMAIN_FILTERS,
  type DomainSortMode,
  type KeywordRow,
  type KeywordsFilterValues,
} from "@/client/features/domain/types";
import { keywordsToTable } from "@/client/features/domain/utils";
import type { DomainOverviewRouteState } from "@/client/features/domain/domainRouteState";
import { pluralKey, useI18n } from "@/client/i18n";
import { exportRows, type ExportFormat } from "@/client/lib/exportRows";
import {
  DOMAIN_KEYWORDS_PAGE_SIZES,
  MAX_DATAFORSEO_FILTER_CONDITIONS,
  type DomainSearchParams,
} from "@/types/schemas/domain";
import {
  RESEARCH_SCOPE_FILTER_SLOTS,
  type ResearchScope,
} from "@/shared/researchScope";

type SearchUpdate = Partial<DomainSearchParams>;

const EMPTY_KEYWORDS: KeywordRow[] = [];

type Props = {
  projectId: string;
  /** Research target as displayed: hostname, plus the path for URL scopes. */
  target: string;
  /** Hostname only, for resolving relative result URLs. */
  hostname: string;
  scope: ResearchScope;
  routeState: DomainOverviewRouteState;
  /** The Top Keywords / Top Pages tabs, shown at the top of the table card. */
  tabs: ReactNode;
  canSaveKeywords: boolean;
  setSearchParams: (updates: SearchUpdate) => void;
  onSortClick: (sort: DomainSortMode) => void;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange: (nextSize: number) => void;
};

export function KeywordsTab({
  projectId,
  target,
  hostname,
  scope,
  routeState,
  tabs,
  canSaveKeywords,
  setSearchParams,
  onSortClick,
  onPageChange,
  onPageSizeChange,
}: Props) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  const [selectedKeywords, setSelectedKeywords] = useState<Set<string>>(
    new Set(),
  );
  const [showFilters, setShowFilters] = useState(false);
  // Scope filters consume part of DataForSEO's fixed filter budget.
  const maxConditions =
    MAX_DATAFORSEO_FILTER_CONDITIONS -
    RESEARCH_SCOPE_FILTER_SLOTS.keywords[scope];
  const filterPreferences = useDomainKeywordFilterPreferences(
    `${projectId}:${target}`,
  );
  const {
    filters: preferredFilters,
    save: savePreferredFilters,
    clear: clearPreferredFilters,
  } = filterPreferences;
  const restoredFilters = routeState.hasAppliedKeywordFilters
    ? routeState.appliedFilters
    : preferredFilters;
  // Filters restored from the URL or saved preferences can exceed this
  // scope's tighter budget; sending them would make the server reject the
  // whole query, so hold them back and let the panel explain.
  const filtersOverBudget =
    countKeywordFilterConditions(restoredFilters) > maxConditions;
  const appliedFilters = filtersOverBudget
    ? EMPTY_DOMAIN_FILTERS
    : restoredFilters;

  const query = useDomainKeywordsQuery({
    projectId,
    domain: target,
    scope,
    locationCode: routeState.sentLocationCode,
    page: routeState.page,
    pageSize: routeState.pageSize,
    sortMode: routeState.sort,
    sortOrder: routeState.order,
    appliedFilters,
    enabled: Boolean(target),
  });

  const rows = query.data?.keywords ?? EMPTY_KEYWORDS;
  const totalCount = query.data?.totalCount ?? null;
  const hasNextPage = query.data?.hasMore ?? false;
  const isFetching = query.isFetching;

  const visibleKeywords = useMemo(() => rows.map((r) => r.keyword), [rows]);
  useEffect(() => {
    const visibleSet = new Set(visibleKeywords);
    setSelectedKeywords((prev) => {
      const next = new Set([...prev].filter((k) => visibleSet.has(k)));
      return next.size === prev.size ? prev : next;
    });
  }, [visibleKeywords]);

  const toggleKeywordSelection = useCallback((keyword: string) => {
    setSelectedKeywords((prev) => {
      const next = new Set(prev);
      if (next.has(keyword)) next.delete(keyword);
      else next.add(keyword);
      return next;
    });
  }, []);

  const saveMutation = useSaveKeywordsMutation({ projectId, queryClient });
  const handleSaveKeywords = useCallback(() => {
    saveSelectedKeywords({
      selectedKeywords,
      filteredKeywords: rows,
      save: saveMutation.mutate,
      projectId,
      locationCode: routeState.sentLocationCode,
    });
  }, [
    projectId,
    routeState.sentLocationCode,
    rows,
    saveMutation.mutate,
    selectedKeywords,
  ]);

  const applyFilters = useCallback(
    (values: KeywordsFilterValues) => {
      if (countKeywordFilterConditions(values) > maxConditions) return;
      savePreferredFilters(values);
      setSearchParams(buildKeywordsSearchUpdate(values));
    },
    [maxConditions, savePreferredFilters, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    const update: SearchUpdate = { page: undefined };
    for (const key of KEYWORD_FILTER_FIELDS) update[key] = undefined;
    clearPreferredFilters();
    setSearchParams(update);
  }, [clearPreferredFilters, setSearchParams]);

  const activeFilterCount = useMemo(
    () =>
      KEYWORD_FILTER_FIELDS.filter((k) => restoredFilters[k].trim() !== "")
        .length,
    [restoredFilters],
  );

  const keywordTextFilters = useMemo(
    () =>
      [
        {
          key: "include",
          label: t("keywords.filters.includeTerms"),
          placeholder: t("keywords.filters.includePlaceholder"),
        },
        {
          key: "exclude",
          label: t("keywords.filters.excludeTerms"),
          placeholder: t("keywords.filters.excludePlaceholder"),
        },
      ] as const,
    [t],
  );
  const keywordRangeFilters = useMemo(
    () =>
      [
        {
          title: t("domain.keywords.filters.traffic"),
          minKey: "minTraffic",
          maxKey: "maxTraffic",
        },
        {
          title: t("keywords.table.columns.volume"),
          minKey: "minVol",
          maxKey: "maxVol",
        },
        {
          title: t("keywords.filters.cpcUsd"),
          minKey: "minCpc",
          maxKey: "maxCpc",
          step: "0.01",
        },
        {
          title: t("domain.keywords.filters.scoreKd"),
          minKey: "minKd",
          maxKey: "maxKd",
        },
        {
          title: t("domain.keywords.columns.rank"),
          minKey: "minRank",
          maxKey: "maxRank",
        },
      ] as const,
    [t],
  );

  const exportTable = useMemo(() => keywordsToTable(rows, t), [rows, t]);
  const fileNamePrefix = target.replaceAll("/", "-");
  const selectedExportTable = useMemo(
    () =>
      keywordsToTable(
        rows.filter((r) => selectedKeywords.has(r.keyword)),
        t,
      ),
    [rows, selectedKeywords, t],
  );
  const displayCount = totalCount ?? rows.length;
  const countSummary = t(
    pluralKey(
      displayCount,
      "common.count.keywordsOne",
      "common.count.keywordsOther",
    ),
    { count: formatNumber(displayCount) },
  );

  const exportAll = (format: ExportFormat) =>
    void exportRows({
      format,
      feature: "domain_overview",
      ...exportTable,
      filename: `${fileNamePrefix}-keywords`,
      records: rows,
    });
  const exportSelection = (format: ExportFormat) =>
    void exportRows({
      format,
      feature: "domain_overview",
      ...selectedExportTable,
      filename: `${fileNamePrefix}-selected-keywords`,
      scope: "selection",
    });

  return (
    <>
      <TableBulkActionBar
        selectedCount={selectedKeywords.size}
        onClear={() => setSelectedKeywords(new Set())}
        actions={
          <div className="flex items-center px-1.5">
            <TableBulkActionButton
              icon={<Save className="size-3.5" />}
              onClick={handleSaveKeywords}
              disabled={!canSaveKeywords}
            >
              {t("domain.keywords.bulk.saveKeywords")}
            </TableBulkActionButton>
            <TableBulkExportMenu
              actions={[
                {
                  label: t("common.actions.exportMenuSheets"),
                  icon: <Sheet className="size-4" />,
                  onClick: () => exportSelection("sheets"),
                },
                {
                  label: t("domain.keywords.bulk.downloadCsv"),
                  icon: <Download className="size-4" />,
                  onClick: () => exportSelection("csv"),
                },
              ]}
            />
          </div>
        }
      />

      <DomainKeywordsTable
        domain={hostname}
        rows={rows}
        selectedKeywords={selectedKeywords}
        visibleKeywords={visibleKeywords}
        sortMode={routeState.sort}
        currentSortOrder={routeState.order}
        onSortClick={onSortClick}
        onToggleKeyword={toggleKeywordSelection}
        isLoading={isFetching && (showFilters || rows.length === 0)}
        isFiltered={!filtersOverBudget && activeFilterCount > 0}
        onClearFilters={resetFilters}
        error={
          query.isError ? (
            <QueryError
              error={query.error}
              fallback={t("domain.keywords.loadError")}
              onRetry={() => void query.refetch()}
              isRetrying={isFetching}
            />
          ) : null
        }
        toolbar={
          <>
            {tabs}
            <DomainTableToolbar
              overBudgetLimit={filtersOverBudget ? maxConditions : null}
              showFilters={showFilters}
              onToggleFilters={() => setShowFilters((prev) => !prev)}
              activeFilterCount={activeFilterCount}
              countSummary={countSummary}
              onExport={exportAll}
              filterPanel={
                <DomainFilterPanel
                  activeFilterCount={activeFilterCount}
                  appliedFilters={restoredFilters}
                  fields={KEYWORD_FILTER_FIELDS}
                  textFields={keywordTextFilters}
                  rangeFields={keywordRangeFilters}
                  countConditions={countKeywordFilterConditions}
                  maxConditions={maxConditions}
                  onApply={applyFilters}
                  onClear={resetFilters}
                />
              }
            >
              <span className="text-sm text-muted-foreground">
                ·{" "}
                {selectedKeywords.size > 0
                  ? t("common.count.selected", {
                      count: formatNumber(selectedKeywords.size),
                    })
                  : t("domain.keywords.selectHint")}
              </span>
            </DomainTableToolbar>
          </>
        }
        footer={
          <TablePagination
            page={routeState.page}
            pageSize={routeState.pageSize}
            pageSizes={DOMAIN_KEYWORDS_PAGE_SIZES}
            totalCount={totalCount}
            hasNextPage={hasNextPage}
            isLoading={isFetching}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
            renderPageButton={DomainPageLink}
          />
        }
      />
    </>
  );
}
