import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { LineChart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/client/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import { LOCATIONS } from "@/client/features/keywords/locations";
import { formatRankTrackingLocation } from "@/client/features/rank-tracking/rankTrackingLabels";
import { pluralKey, useI18n } from "@/client/i18n";
import { captureClientEvent } from "@/client/lib/posthog";
import {
  addTrackingKeywords,
  getRankTrackingConfigs,
} from "@/serverFunctions/rank-tracking";
import { MAX_TRACKED_KEYWORD_LENGTH } from "@/shared/rank-tracking";

/** Adds the given queries to one of the project's rank trackers. */
export function TrackRankingsMenu({
  projectId,
  queries,
  onAdded,
  variant = "ghost",
}: {
  projectId: string;
  queries: string[];
  onAdded?: () => void;
  /** Ghost in the bulk action bar; outline beside other outline buttons. */
  variant?: "ghost" | "outline";
}) {
  const { t, locale, formatNumber, formatCountryName } = useI18n();
  const queryClient = useQueryClient();
  const configsQuery = useQuery({
    queryKey: ["rankTrackingConfigs", projectId],
    queryFn: () => getRankTrackingConfigs({ data: { projectId } }),
  });
  const configs = configsQuery.data ?? [];

  const add = useMutation({
    mutationFn: (configId: string) =>
      addTrackingKeywords({
        data: {
          projectId,
          configId,
          // One overlong query would fail the whole request.
          keywords: queries.filter(
            (query) => query.length <= MAX_TRACKED_KEYWORD_LENGTH,
          ),
        },
      }),
    onSuccess: (result, configId) => {
      captureClientEvent("rank_tracking:keywords_add", {
        source_feature: "search_performance",
        keyword_count: result.added,
      });
      for (const key of [
        "rankTrackingResults",
        "rankTrackingCostEstimate",
        "rankTrackingLatestRun",
      ]) {
        void queryClient.invalidateQueries({
          queryKey: [key, projectId, configId],
        });
      }
      void queryClient.invalidateQueries({
        queryKey: ["rankTrackingConfigSummaries", projectId],
      });
      const skipped = queries.length - result.added;
      if (skipped > 0) {
        toast.success(
          t(
            pluralKey(
              result.added,
              "searchPerformance.trackRankings.addedWithSkippedOne",
              "searchPerformance.trackRankings.addedWithSkippedOther",
            ),
            {
              count: formatNumber(result.added),
              skipped: formatNumber(skipped),
            },
          ),
        );
      } else {
        toast.success(
          t(
            pluralKey(
              result.added,
              "searchPerformance.trackRankings.addedOne",
              "searchPerformance.trackRankings.addedOther",
            ),
            { count: formatNumber(result.added) },
          ),
        );
      }
      if (result.checkScheduledSoon) {
        toast.info(t("rankTracking.detail.scheduledCheckSoon"));
      }
      onAdded?.();
    },
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant={variant} size="sm" pending={add.isPending} />}
      >
        {add.isPending ? null : <LineChart data-icon="inline-start" />}
        {t("searchPerformance.trackRankings.button")}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="end" className="w-72">
        {configs.length === 0 ? (
          <DropdownMenuItem
            disabled={configsQuery.isLoading}
            render={
              <Link to="/p/$projectId/rank-tracking" params={{ projectId }} />
            }
          >
            {configsQuery.isLoading
              ? t("searchPerformance.trackRankings.loading")
              : t("searchPerformance.trackRankings.setupFirst")}
          </DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuLabel>
              {t("searchPerformance.trackRankings.menuLabel")}
            </DropdownMenuLabel>
            {configs.map((config) => {
              const location =
                config.locationName || LOCATIONS[config.locationCode]
                  ? formatRankTrackingLocation(
                      config.locationCode,
                      config.locationName,
                      locale,
                      formatCountryName,
                    )
                  : String(config.locationCode);
              return (
                <DropdownMenuItem
                  key={config.id}
                  disabled={add.isPending}
                  onClick={() => add.mutate(config.id)}
                >
                  <span className="truncate">
                    {config.domain} · {location}
                  </span>
                </DropdownMenuItem>
              );
            })}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
