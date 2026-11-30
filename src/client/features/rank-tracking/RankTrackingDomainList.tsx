import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { RankRowsIllustration } from "@/client/components/EmptyIllustrations";
import { useI18n } from "@/client/i18n";
import {
  AlertTriangle,
  Archive,
  CircleAlert,
  Info,
  Plus,
  ChevronRight,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import {
  getRankTrackingConfigSummaries,
  updateRankTrackingConfig,
} from "@/serverFunctions/rank-tracking";
import { isScheduledRankTrackingInterval } from "@/shared/rank-tracking";
import { formatNextCheck } from "./scheduleTime";
import { ScheduledChecksPausedAlert } from "./ScheduledChecksPausedAlert";
import { SERP_LANGUAGE_OPTIONS } from "@/shared/keyword-locations";
import {
  formatRankTrackingCountry,
  formatRankTrackingDevices,
  formatRankTrackingLocation,
  formatRankTrackingSchedule,
} from "./rankTrackingLabels";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { EmptyState } from "@/client/components/EmptyState";
import { GetCreditsButton } from "@/client/features/billing/InsufficientCreditsError";
import { useCreditBalance } from "@/client/features/billing/useCreditBalance";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardAction,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import {
  applyDomainListFilters,
  countActiveDomainListFilters,
  DomainListFilterBar,
  getDomainListFilterOptions,
  type DomainListFilters,
} from "./RankTrackingFilters";
import { Skeleton } from "@/client/components/ui/skeleton";
import { useDebouncedDraft } from "@/client/hooks/useDebouncedDraft";
import type { RankTrackingListSearch } from "@/types/schemas/rank-tracking-search";
import { QueryError } from "@/client/components/QueryState";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";

type ConfigSummary = Awaited<
  ReturnType<typeof getRankTrackingConfigSummaries>
>[number];

// Below this many domains the list is short enough to scan by eye, so the
// filter controls are more chrome than help. Still shown if filters are active
// (e.g. archiving dropped the count) so they never get orphaned.
const FILTER_BAR_MIN_DOMAINS = 6;

export function RankTrackingDomainList({
  projectId,
  search,
  onSearchChange,
  onAddDomain,
}: {
  projectId: string;
  search: RankTrackingListSearch;
  onSearchChange: (next: RankTrackingListSearch) => void;
  onAddDomain: () => void;
}) {
  const { t, locale, formatCountryName } = useI18n();
  const queryClient = useQueryClient();
  const [archiveTarget, setArchiveTarget] = useState<ConfigSummary | null>(
    null,
  );
  const [query, setQuery] = useDebouncedDraft(search.q ?? "", (q) =>
    onSearchChange({ ...search, q: q || undefined }),
  );
  const filters: DomainListFilters = {
    query,
    device: search.device ?? "all",
    locationCode: search.loc ? String(search.loc) : "all",
  };
  const setFilters = (next: DomainListFilters) => {
    setQuery(next.query);
    if (
      next.device === filters.device &&
      next.locationCode === filters.locationCode
    ) {
      return;
    }
    // Carry the typed query too, so the navigation does not revert it.
    onSearchChange({
      q: next.query || undefined,
      device: next.device === "all" ? undefined : next.device,
      loc: next.locationCode === "all" ? undefined : Number(next.locationCode),
    });
  };
  const clearFilters = () => {
    setQuery("");
    onSearchChange({});
  };
  const summariesQuery = useQuery({
    queryKey: ["rankTrackingConfigSummaries", projectId],
    queryFn: () => getRankTrackingConfigSummaries({ data: { projectId } }),
  });
  const summaries = summariesQuery.data;
  const allSummaries = useMemo(() => summaries ?? [], [summaries]);
  const filteredSummaries = applyDomainListFilters(allSummaries, filters);
  const filterOptions = useMemo(() => {
    const options = getDomainListFilterOptions(allSummaries, {
      locale,
      t,
      formatCountryName,
    });
    // A shared link can filter on a value no tracked domain has. Show it so
    // the select matches the URL.
    const { device, loc } = search;
    if (device && !options.devices.some((o) => o.value === device)) {
      options.devices.push({
        value: device,
        label: formatRankTrackingDevices(device, t),
      });
    }
    if (loc && !options.locations.some((o) => o.value === String(loc))) {
      options.locations.push({
        value: String(loc),
        label: formatRankTrackingCountry(loc, locale, formatCountryName),
      });
    }
    return options;
  }, [allSummaries, search, locale, t, formatCountryName]);
  const activeFilterCount = countActiveDomainListFilters(filters);

  const archiveMutation = useMutation({
    mutationFn: (configId: string) =>
      updateRankTrackingConfig({
        data: { projectId, configId, isActive: false },
      }),
    onSuccess: () => {
      setArchiveTarget(null);
      void queryClient.invalidateQueries({
        queryKey: ["rankTrackingConfigSummaries", projectId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["rankTrackingConfigs", projectId],
      });
      toast.success(t("rankTracking.domainList.archivedToast"));
    },
  });

  return (
    <>
      <ScheduledChecksPausedAlert
        hasScheduledCheck={allSummaries.some((summary) =>
          isScheduledRankTrackingInterval(summary.scheduleInterval),
        )}
      />
      <Card className="gap-0 py-0">
        <CardHeader className="px-5 pt-4 pb-3">
          <CardTitle>
            <h2 className="text-sm font-semibold">
              {t("rankTracking.domainList.title")}
            </h2>
          </CardTitle>
          <CardAction className="self-center">
            <Button size="sm" onClick={onAddDomain}>
              <Plus data-icon="inline-start" />
              {t("rankTracking.domainList.addDomain")}
            </Button>
          </CardAction>
        </CardHeader>
        {(allSummaries.length >= FILTER_BAR_MIN_DOMAINS ||
          activeFilterCount > 0) && (
          <DomainListFilterBar
            filters={filters}
            options={filterOptions}
            activeFilterCount={activeFilterCount}
            onChange={setFilters}
            onReset={clearFilters}
          />
        )}
        <div className="divide-y divide-border border-t border-border">
          {summariesQuery.isError && (
            <div className="px-5 py-4">
              <QueryError
                error={summariesQuery.error}
                fallback={t("rankTracking.domainList.loadError")}
                onRetry={() => void summariesQuery.refetch()}
                isRetrying={summariesQuery.isFetching}
              />
            </div>
          )}
          {summariesQuery.isPending ? (
            <div className="space-y-4 px-5 py-4" aria-busy>
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-72" />
                </div>
              ))}
            </div>
          ) : !summaries ? null : summaries.length === 0 ? (
            <EmptyState
              variant="plain"
              illustration={<RankRowsIllustration />}
              title={t("rankTracking.domainList.emptyTitle")}
              description={t("rankTracking.domainList.emptyDescription")}
            />
          ) : filteredSummaries.length === 0 ? (
            <EmptyState
              variant="plain"
              kind="filtered"
              title={t("rankTracking.domainList.filteredTitle")}
              description={t("rankTracking.domainList.filteredDescription")}
              action={
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  {t("widgets.table.clearFilters")}
                </Button>
              }
            />
          ) : (
            filteredSummaries.map((summary) => (
              <DomainRow
                key={summary.id}
                projectId={projectId}
                summary={summary}
                // Only needed to tell apart trackers that differ by language
                // alone; otherwise the language is just noise.
                showLanguage={allSummaries.some(
                  (other) =>
                    other.domain === summary.domain &&
                    other.locationCode === summary.locationCode &&
                    other.languageCode !== summary.languageCode,
                )}
                onArchive={() => setArchiveTarget(summary)}
              />
            ))
          )}
        </div>

        {archiveTarget && (
          <ConfirmDialog
            title={t("rankTracking.domainList.archiveTitle", {
              domain: archiveTarget.domain,
            })}
            confirmLabel={t("rankTracking.domainList.archiveConfirm")}
            destructive
            pending={archiveMutation.isPending}
            onConfirm={() => archiveMutation.mutate(archiveTarget.id)}
            onClose={() => setArchiveTarget(null)}
          >
            {t("rankTracking.domainList.archiveDescription")}
          </ConfirmDialog>
        )}
      </Card>
    </>
  );
}

/** A spent auto-reload budget holds credits back, so it isn't "out of credits". */
function CreditsSkipNotice() {
  const { t } = useI18n();
  const { autoReloadState } = useCreditBalance();
  const message =
    autoReloadState === "budget_spent"
      ? t("rankTracking.domainList.skipBudgetSpent")
      : t("rankTracking.domainList.skipOutOfCredits");
  return (
    <div className="mt-1 flex items-center gap-2 text-xs text-destructive">
      <CircleAlert className="size-3" />
      {message}
      {/* Above the row link, like the archive button. */}
      <span className="pointer-events-auto relative z-10">
        <GetCreditsButton />
      </span>
    </div>
  );
}

function DomainRow({
  projectId,
  summary,
  showLanguage,
  onArchive,
}: {
  projectId: string;
  summary: ConfigSummary;
  showLanguage: boolean;
  onArchive: () => void;
}) {
  const { t, locale, formatDate, formatNumber, formatCountryName } = useI18n();
  return (
    <div className="relative flex w-full items-center gap-4 px-5 py-3.5 transition-colors hover:bg-foreground/[0.03]">
      <Link
        to="/p/$projectId/rank-tracking/$configId"
        params={{ projectId, configId: summary.id }}
        className="absolute inset-0 z-0"
        aria-label={t("rankTracking.domainList.openAriaLabel", {
          domain: summary.domain,
        })}
      />
      <div className="min-w-0 flex-1 pointer-events-none">
        <p className="font-medium truncate">{summary.domain}</p>
        <p className="text-xs text-muted-foreground">
          {formatRankTrackingLocation(
            summary.locationCode,
            summary.locationName,
            locale,
            formatCountryName,
          )}{" "}
          {showLanguage && (
            <>
              &middot;{" "}
              {SERP_LANGUAGE_OPTIONS.find(
                (option) => option.code === summary.languageCode,
              )?.label ?? summary.languageCode}{" "}
            </>
          )}
          &middot; {formatRankTrackingDevices(summary.devices, t)} &middot;{" "}
          {formatRankTrackingSchedule(summary.scheduleInterval, t)}
          {summary.scheduleInterval !== "manual" && summary.nextCheckAt && (
            <>
              {" "}
              &middot;{" "}
              {t("rankTracking.domainList.nextCheck", {
                time: formatNextCheck(summary.nextCheckAt, locale),
              })}
            </>
          )}
          {summary.lastRunCompletedAt && (
            <>
              {" "}
              &middot;{" "}
              {t("rankTracking.domainList.lastCheck", {
                date: formatDate(parseDbTimestamp(summary.lastRunCompletedAt)),
              })}
              {summary.lastRunIncomplete && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      // Above the row link, like the archive button.
                      <span
                        aria-label={t(
                          "rankTracking.domainList.incompleteAriaLabel",
                        )}
                        className="pointer-events-auto relative z-10 ml-1 inline-flex cursor-help align-text-bottom"
                      />
                    }
                  >
                    <Info className="size-3.5" aria-hidden />
                  </TooltipTrigger>
                  <TooltipContent>
                    {t("rankTracking.domainList.incompleteTooltip")}
                  </TooltipContent>
                </Tooltip>
              )}
            </>
          )}
        </p>
        {summary.lastSkipReason === "insufficient_credits" && (
          <CreditsSkipNotice />
        )}
        {summary.lastSkipReason === "plan_required" && (
          <p className="flex items-center gap-1 text-xs text-warning">
            <AlertTriangle className="size-3" />
            {t("rankTracking.domainList.skipPlanRequired")}
          </p>
        )}
      </div>
      <div className="hidden sm:flex items-center gap-6 text-sm pointer-events-none">
        {summary.keywordCount > 0 && (
          <div className="text-center">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              {t("rankTracking.domainList.keywordsLabel")}
            </p>
            <p className="font-mono font-medium">
              {formatNumber(summary.keywordCount)}
            </p>
          </div>
        )}
      </div>
      <Button
        variant="ghost"
        size="icon-xs"
        className="relative z-10 text-muted-foreground hover:text-destructive"
        title={t("rankTracking.domainList.archiveTitleAttr")}
        aria-label={t("rankTracking.domainList.archiveAriaLabel", {
          domain: summary.domain,
        })}
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          onArchive();
        }}
      >
        <Archive className="size-4" />
      </Button>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground pointer-events-none" />
    </div>
  );
}
