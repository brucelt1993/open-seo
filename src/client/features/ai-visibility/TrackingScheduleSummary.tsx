import { CalendarClock, Pause } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { formatRankTrackingSchedule } from "@/client/features/rank-tracking/rankTrackingLabels";
import { useI18n } from "@/client/i18n";
import type { AiTracker } from "@/shared/ai-visibility";
import { aiDate } from "./shared";

/** The schedule section of Tracking settings. Changes go through a cost review. */
export function TrackingScheduleSummary({
  tracker,
  canSchedule,
  pausePending,
  onSchedule,
  onPause,
}: {
  tracker: AiTracker;
  canSchedule: boolean;
  pausePending: boolean;
  onSchedule: () => void;
  onPause: () => void;
}) {
  const { t, locale } = useI18n();
  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">
        {t("aiVisibilitySetup.scheduleSummary.title")}
      </h3>
      {tracker.enabled ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-3">
          <p className="text-sm">
            {formatRankTrackingSchedule(tracker.scheduleInterval, t)}
            <span className="text-muted-foreground">
              {t("aiVisibilitySetup.scheduleSummary.nextRun", {
                time: aiDate(tracker.nextCheckAt, locale),
              })}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={pausePending}
              onClick={onPause}
            >
              <Pause />
              {t("aiVisibilitySetup.scheduleSummary.pause")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!canSchedule}
              onClick={onSchedule}
            >
              <CalendarClock />
              {t("aiVisibilitySetup.scheduleSummary.changeSchedule")}
            </Button>
          </div>
        </div>
      ) : (
        <Button
          type="button"
          size="sm"
          disabled={!canSchedule}
          onClick={onSchedule}
        >
          <CalendarClock />
          {t("aiVisibilitySetup.scheduleSummary.scheduleTracking")}
        </Button>
      )}
    </section>
  );
}
