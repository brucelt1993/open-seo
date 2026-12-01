import { useState } from "react";
import { MoreHorizontal, Play, RefreshCw } from "lucide-react";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { Button } from "@/client/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import { pluralKey, useI18n } from "@/client/i18n";

function ItemText({
  label,
  description,
}: {
  label: string;
  description: string;
}) {
  return (
    <span className="flex flex-col">
      <span>{label}</span>
      <span className="text-xs text-muted-foreground">{description}</span>
    </span>
  );
}

export function MoreMenu({
  onCheckNow,
  checkBusy,
  onRefreshMetrics,
  metricsRefreshing,
  trackedKeywordCount,
  hasData,
}: {
  onCheckNow: () => void;
  checkBusy: boolean;
  onRefreshMetrics: () => void;
  metricsRefreshing: boolean;
  trackedKeywordCount: number;
  hasData: boolean;
}) {
  const { t, formatNumber } = useI18n();
  const [confirmingRefresh, setConfirmingRefresh] = useState(false);
  const moreActionsLabel = t("rankTracking.moreMenu.ariaLabel");
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={moreActionsLabel}
              title={moreActionsLabel}
            />
          }
        >
          <MoreHorizontal />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuItem onClick={onCheckNow} disabled={checkBusy}>
            <Play />
            <ItemText
              label={
                checkBusy
                  ? t("rankTracking.moreMenu.running")
                  : t("rankTracking.moreMenu.checkRankings")
              }
              description={t("rankTracking.moreMenu.checkRankingsDesc")}
            />
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setConfirmingRefresh(true)}
            disabled={metricsRefreshing || !hasData}
          >
            <RefreshCw className={metricsRefreshing ? "animate-spin" : ""} />
            <ItemText
              label={
                metricsRefreshing
                  ? t("rankTracking.moreMenu.refreshing")
                  : t("rankTracking.moreMenu.updateStats")
              }
              description={t("rankTracking.moreMenu.updateStatsDesc")}
            />
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {confirmingRefresh ? (
        <ConfirmDialog
          title={t("rankTracking.moreMenu.confirmTitle")}
          confirmLabel={t("rankTracking.moreMenu.confirmAction")}
          onConfirm={() => {
            setConfirmingRefresh(false);
            onRefreshMetrics();
          }}
          onClose={() => setConfirmingRefresh(false)}
        >
          {t(
            pluralKey(
              trackedKeywordCount,
              "rankTracking.moreMenu.confirmBodyOne",
              "rankTracking.moreMenu.confirmBodyOther",
            ),
            { count: formatNumber(trackedKeywordCount) },
          )}
        </ConfirmDialog>
      ) : null}
    </>
  );
}
