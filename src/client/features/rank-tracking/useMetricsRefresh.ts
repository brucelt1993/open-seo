import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { pluralKey, useI18n } from "@/client/i18n";
import { refreshTrackingKeywordMetrics } from "@/serverFunctions/rank-tracking";

export function useMetricsRefresh(projectId: string, configId: string) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () =>
      refreshTrackingKeywordMetrics({
        data: { projectId, configId },
      }),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: ["rankTrackingResults", projectId, configId],
      });
      toast.success(
        t(
          pluralKey(
            result.updated,
            "rankTracking.toast.metricsUpdatedOne",
            "rankTracking.toast.metricsUpdatedOther",
          ),
          { count: formatNumber(result.updated) },
        ),
      );
    },
  });
  return { refresh: mutation.mutate, isRefreshing: mutation.isPending };
}
