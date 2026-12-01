import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { pluralKey, useI18n } from "@/client/i18n";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { captureClientEvent } from "@/client/lib/posthog";
import {
  refreshSavedKeywordMetrics,
  removeSavedKeywords,
  updateSavedKeywordTags,
} from "@/serverFunctions/keywords";

export function useSavedKeywordsMutations({
  projectId,
  onRemoved,
  onRemoveError,
  onTagged,
}: {
  projectId: string;
  onRemoved: () => void;
  onRemoveError: (message: string) => void;
  onTagged: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const queryClient = useQueryClient();

  const invalidateSavedKeywords = () =>
    queryClient.invalidateQueries({ queryKey: ["savedKeywords", projectId] });

  const removeMutation = useMutation({
    mutationFn: (savedKeywordIds: string[]) =>
      removeSavedKeywords({ data: { projectId, savedKeywordIds } }),
    onSuccess: (result) => {
      onRemoved();
      void invalidateSavedKeywords();
      captureClientEvent("saved_keywords:bulk_remove", {
        count: result.deletedCount,
      });
      toast.success(
        t(
          pluralKey(
            result.deletedCount,
            "savedKeywords.toast.removedOne",
            "savedKeywords.toast.removedOther",
          ),
          { count: formatNumber(result.deletedCount) },
        ),
      );
    },
    onError: (error) => {
      onRemoveError(
        getStandardErrorMessage(error, t("savedKeywords.errors.removeFailed")),
      );
    },
  });

  const tagMutation = useMutation({
    mutationFn: (input: {
      savedKeywordIds: string[];
      addTags?: string[];
      removeTagIds?: string[];
    }) =>
      updateSavedKeywordTags({
        data: {
          projectId,
          savedKeywordIds: input.savedKeywordIds,
          addTags: input.addTags,
          removeTagIds: input.removeTagIds,
        },
      }),
    onSuccess: (result) => {
      onTagged();
      void invalidateSavedKeywords();
      toast.success(
        t(
          pluralKey(
            result.taggedCount,
            "savedKeywords.toast.taggedOne",
            "savedKeywords.toast.taggedOther",
          ),
          { count: formatNumber(result.taggedCount) },
        ),
      );
    },
  });

  const refreshMetricsMutation = useMutation({
    mutationFn: () => refreshSavedKeywordMetrics({ data: { projectId } }),
    onSuccess: (result) => {
      void invalidateSavedKeywords();
      toast.success(
        t(
          pluralKey(
            result.updated,
            "savedKeywords.toast.statsUpdatedOne",
            "savedKeywords.toast.statsUpdatedOther",
          ),
          { count: formatNumber(result.updated) },
        ),
      );
    },
  });

  return { removeMutation, tagMutation, refreshMetricsMutation };
}
