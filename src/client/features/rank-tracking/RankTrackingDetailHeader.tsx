import { useMemo } from "react";
import { Monitor, Plus, Settings, Smartphone } from "lucide-react";
import { SegmentedToggle } from "@/client/components/SegmentedToggle";
import { Button } from "@/client/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { useI18n } from "@/client/i18n";
import { formatNextCheck } from "./scheduleTime";
import {
  formatRankTrackingDevices,
  formatRankTrackingLocation,
  formatRankTrackingSchedule,
} from "./rankTrackingLabels";
import type { RankTrackingConfig } from "@/types/schemas/rank-tracking";
import {
  comparePeriodSchema,
  type ComparePeriod,
} from "@/types/schemas/rank-tracking-search";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";

export function RankTrackingDetailHeader({
  config,
  run,
  costEstimate,
  hasBothDevices,
  activeDevice,
  onActiveDeviceChange,
  comparePeriod,
  onComparePeriodChange,
  onEdit,
  onToggleAddKeywords,
}: {
  config: RankTrackingConfig;
  run: { lastCheckedAt: string | null } | null | undefined;
  costEstimate: { keywordCount: number; costUsd: number } | undefined;
  hasBothDevices: boolean;
  activeDevice: "desktop" | "mobile";
  onActiveDeviceChange: (v: "desktop" | "mobile") => void;
  comparePeriod: ComparePeriod;
  onComparePeriodChange: (v: ComparePeriod) => void;
  onEdit: () => void;
  onToggleAddKeywords: () => void;
}) {
  const { t, locale, formatDate, formatCountryName } = useI18n();
  const compareItems = useMemo<{ value: ComparePeriod; label: string }[]>(
    () => [
      { value: "1d", label: t("rankTracking.detail.compare.1d") },
      { value: "7d", label: t("rankTracking.detail.compare.7d") },
      { value: "30d", label: t("rankTracking.detail.compare.30d") },
      { value: "90d", label: t("rankTracking.detail.compare.90d") },
    ],
    [t],
  );
  const compareLabel = t("rankTracking.detail.compareAriaLabel");

  return (
    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 px-4 pt-4 pb-3">
      <div>
        <h2 className="text-lg font-semibold">{config.domain}</h2>
        <p className="text-xs text-muted-foreground">
          {formatRankTrackingLocation(
            config.locationCode,
            config.locationName,
            locale,
            formatCountryName,
          )}{" "}
          &middot;{" "}
          {config.devices === "desktop" ? (
            formatRankTrackingDevices(config.devices, t)
          ) : (
            <Tooltip>
              <TooltipTrigger
                delay={150}
                render={
                  <span className="cursor-help underline decoration-dotted underline-offset-2" />
                }
              >
                {formatRankTrackingDevices(config.devices, t)}
              </TooltipTrigger>
              <TooltipContent>
                {t("rankTracking.detail.mobileTooltip")}
              </TooltipContent>
            </Tooltip>
          )}{" "}
          &middot; {formatRankTrackingSchedule(config.scheduleInterval, t)}
          {config.scheduleInterval !== "manual" && config.nextCheckAt && (
            <>
              {" "}
              &middot;{" "}
              {t("rankTracking.detail.nextCheck", {
                time: formatNextCheck(config.nextCheckAt, locale),
              })}
            </>
          )}
          {run?.lastCheckedAt && (
            <>
              {" "}
              &middot;{" "}
              {t("rankTracking.detail.lastCheck", {
                date: formatDate(parseDbTimestamp(run.lastCheckedAt)),
              })}
            </>
          )}
          {costEstimate && costEstimate.keywordCount > 0 && (
            <>
              {" "}
              &middot;{" "}
              {t("rankTracking.detail.costPerCheck", {
                cost: costEstimate.costUsd.toFixed(2),
              })}
            </>
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {hasBothDevices && (
          <SegmentedToggle
            items={[
              {
                value: "desktop" as const,
                icon: <Monitor className="size-3.5" />,
                label: t("rankTracking.devices.desktop"),
              },
              {
                value: "mobile" as const,
                icon: <Smartphone className="size-3.5" />,
                label: t("rankTracking.devices.mobile"),
              },
            ]}
            value={activeDevice}
            onChange={onActiveDeviceChange}
          />
        )}
        <Select
          items={compareItems}
          value={comparePeriod}
          onValueChange={(value) => {
            const parsed = comparePeriodSchema.safeParse(value);
            if (parsed.success) onComparePeriodChange(parsed.data);
          }}
        >
          <SelectTrigger
            size="sm"
            aria-label={compareLabel}
            title={compareLabel}
            className="text-xs"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {compareItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="hidden h-6 w-px bg-border sm:block" />
        <Button variant="outline" size="sm" onClick={onEdit}>
          <Settings data-icon="inline-start" />
          {t("rankTracking.detail.configure")}
        </Button>
        <Button size="sm" onClick={onToggleAddKeywords}>
          <Plus data-icon="inline-start" />
          {t("rankTracking.detail.addKeywords")}
        </Button>
      </div>
    </div>
  );
}
