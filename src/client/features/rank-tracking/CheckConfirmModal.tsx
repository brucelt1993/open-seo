import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { pluralKey, RichText, useI18n } from "@/client/i18n";
import type { RankTrackingConfig } from "@/types/schemas/rank-tracking";
import { devicesCount } from "@/shared/rank-tracking";

export function CheckConfirmModal({
  keywordCount,
  devices,
  costUsd,
  isScheduled,
  isPending,
  onRunNow,
  onCancel,
}: {
  keywordCount: number;
  devices: RankTrackingConfig["devices"];
  /** Server estimate; it prices each keyword's text (operators cost 5x). */
  costUsd: number | undefined;
  /** Whether the tracker also checks on a schedule. */
  isScheduled: boolean;
  isPending: boolean;
  onRunNow: () => void;
  onCancel: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const dc = devicesCount(devices);
  const formattedKeywordCount = formatNumber(keywordCount);
  const formattedDeviceCount = formatNumber(dc);
  const keywordsPart = t(
    pluralKey(
      keywordCount,
      "common.count.keywordsOne",
      "common.count.keywordsOther",
    ),
    { count: formattedKeywordCount },
  );
  const devicesPart = t(
    pluralKey(
      dc,
      "rankTracking.checkConfirm.deviceCountOne",
      "rankTracking.checkConfirm.deviceCountOther",
    ),
    { count: formattedDeviceCount },
  );

  return (
    <ConfirmDialog
      title={t(
        pluralKey(
          keywordCount,
          "rankTracking.checkConfirm.titleOne",
          "rankTracking.checkConfirm.titleOther",
        ),
        { count: formattedKeywordCount },
      )}
      confirmLabel={t("rankTracking.checkConfirm.confirm")}
      pending={isPending}
      onConfirm={onRunNow}
      onClose={onCancel}
    >
      <span className="flex flex-col gap-1">
        <span>
          {t("rankTracking.checkConfirm.breakdown", {
            keywords: keywordsPart,
            devices: devicesPart,
          })}
        </span>
        {costUsd != null ? (
          <span>
            <RichText
              id="rankTracking.checkConfirm.costUpTo"
              values={{ cost: costUsd.toFixed(2) }}
              components={{
                price: (children) => (
                  <span className="font-mono font-semibold text-foreground">
                    {children}
                  </span>
                ),
              }}
            />
          </span>
        ) : null}
        <span>
          {t("rankTracking.checkDuration")}
          {isScheduled
            ? ` ${t("rankTracking.checkConfirm.scheduleUnchanged")}`
            : null}
        </span>
      </span>
    </ConfirmDialog>
  );
}
