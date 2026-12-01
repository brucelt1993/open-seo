import { Loader2 } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { DialogFooter } from "@/client/components/ui/dialog";
import type {
  AiCostEstimate,
  AiScheduleInterval,
} from "@/shared/ai-visibility";
import {
  pluralKey,
  RichText,
  useI18n,
  type TranslationKey,
} from "@/client/i18n";
import { EngineLabel } from "./EngineLabel";
import type { AiTrackerPatch } from "@/types/schemas/ai-visibility";
import { AiQueryError, aiMoney, localizeAiMarket } from "./shared";

export type TrackerSetupReviewData = {
  patch: AiTrackerPatch;
  estimate: AiCostEstimate;
};

const INTERVAL_ADVERB_KEYS = {
  daily: "aiVisibilitySetup.setupReview.intervalAdverb.daily",
  weekly: "aiVisibilitySetup.setupReview.intervalAdverb.weekly",
  monthly: "aiVisibilitySetup.setupReview.intervalAdverb.monthly",
} as const satisfies Record<AiScheduleInterval, TranslationKey>;

export function TrackerSetupReview({
  review,
  enabled,
  creating,
  pending,
  error,
  canSchedule,
  scheduling,
  onBack,
  onSave,
  onSaveAndSchedule,
}: {
  review: TrackerSetupReviewData;
  enabled: boolean;
  /** No tracker yet; saving creates one on the weekly schedule. */
  creating: boolean;
  pending: boolean;
  error: unknown;
  canSchedule: boolean;
  scheduling: boolean;
  onBack: () => void;
  onSave: () => void;
  onSaveAndSchedule: () => void;
}) {
  const { t, locale, formatCountryName, formatNumber } = useI18n();
  const paused = !enabled && !creating;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {enabled
          ? t("aiVisibilitySetup.setupReview.introEnabled")
          : creating
            ? t("aiVisibilitySetup.setupReview.introCreating")
            : t("aiVisibilitySetup.setupReview.introPaused")}
      </p>
      <dl className="grid grid-cols-2 gap-4 rounded-lg border p-4 text-sm border-border">
        {review.patch.engines && (
          <div>
            <dt className="text-muted-foreground">
              {t("aiVisibilitySetup.setupReview.engines")}
            </dt>
            <dd className="mt-1 flex flex-wrap gap-x-3 gap-y-1">
              {review.patch.engines?.map((engine) => (
                <EngineLabel key={engine} engine={engine} />
              ))}
            </dd>
          </div>
        )}
        {review.patch.prompts !== undefined && (
          <div>
            <dt className="text-muted-foreground">
              {t("aiVisibilitySetup.setupReview.newPrompts")}
            </dt>
            <dd className="mt-1">
              {formatNumber(review.patch.prompts?.length ?? 0)}
            </dd>
          </div>
        )}
        {review.patch.prompts?.[0]?.topic && (
          <div>
            <dt className="text-muted-foreground">
              {t("aiVisibilitySetup.setupReview.topic")}
            </dt>
            <dd className="mt-1">{review.patch.prompts[0].topic}</dd>
          </div>
        )}
        {review.patch.locationCode && review.patch.languageCode && (
          <div>
            <dt className="text-muted-foreground">
              {t("aiVisibilitySetup.setupReview.market")}
            </dt>
            <dd className="mt-1">
              {localizeAiMarket(
                {
                  locationCode: review.patch.locationCode,
                  languageCode: review.patch.languageCode,
                },
                locale,
                formatCountryName,
                t,
              )}
            </dd>
          </div>
        )}
      </dl>
      {!!review.patch.prompts?.length && (
        <div
          className="max-h-56 space-y-2 overflow-y-auto rounded-lg border p-4 border-border"
          data-ph-mask
        >
          <h3 className="text-sm font-semibold">
            {t("aiVisibilitySetup.setupReview.promptsToAdd")}
          </h3>
          {review.patch.prompts.map((prompt) => (
            <p
              key={prompt.text}
              className="whitespace-pre-wrap text-[0.8125rem] leading-relaxed"
            >
              {prompt.text}
            </p>
          ))}
        </div>
      )}
      <div className="space-y-1 rounded-lg bg-muted/60 p-4 text-sm">
        <p>
          <RichText
            id={pluralKey(
              review.estimate.observations,
              "aiVisibilitySetup.setupReview.runEstimateOne",
              "aiVisibilitySetup.setupReview.runEstimateOther",
            )}
            values={{
              count: formatNumber(review.estimate.observations),
              cost: aiMoney(review.estimate.costUsd, locale),
            }}
            components={{
              count: (children) => <strong>{children}</strong>,
              cost: (children) => <strong>{children}</strong>,
            }}
          />
        </p>
        <p>
          <RichText
            id="aiVisibilitySetup.setupReview.monthlyEstimate"
            values={{
              cost: aiMoney(review.estimate.monthlyCostUsd, locale),
              interval: t(
                INTERVAL_ADVERB_KEYS[review.estimate.scheduleInterval],
              ),
            }}
            components={{
              cost: (children) => <strong>{children}</strong>,
            }}
          />
        </p>
      </div>
      {!!error && <AiQueryError error={error} />}
      <DialogFooter>
        <Button
          type="button"
          variant="ghost"
          disabled={pending}
          onClick={onBack}
        >
          {t("aiVisibilitySetup.setupReview.backToEditing")}
        </Button>
        <Button
          type="button"
          variant={paused ? "secondary" : "default"}
          disabled={pending}
          onClick={onSave}
        >
          {pending && !scheduling && (
            <Loader2 className="size-4 animate-spin" />
          )}
          {enabled
            ? t("aiVisibilitySetup.setupReview.saveReviewed")
            : creating
              ? t("aiVisibilitySetup.setupReview.saveAndTrackWeekly")
              : t("aiVisibilitySetup.setupReview.saveAsPaused")}
        </Button>
        {paused && (
          <Button
            type="button"
            disabled={
              pending || !canSchedule || review.estimate.observations === 0
            }
            onClick={onSaveAndSchedule}
          >
            {pending && scheduling && (
              <Loader2 className="size-4 animate-spin" />
            )}
            {t("aiVisibilitySetup.setupReview.saveAndTrackWeekly")}
          </Button>
        )}
      </DialogFooter>
    </div>
  );
}
