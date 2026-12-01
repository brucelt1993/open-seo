import { useMemo, type MutableRefObject } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Star } from "lucide-react";
import { makeSelectionColumn } from "@/client/components/table/DataTable";
import { ScoreBadge } from "@/client/components/table/ScoreBadge";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { useI18n } from "@/client/i18n/core";
import type { RankTrackingRow } from "@/types/schemas/rank-tracking";
import { formatLocationLabel } from "@/shared/keyword-locations";
import {
  CpcCell,
  DeviceRankCell,
  DeviceUrlCell,
  SerpFeatureTags,
  VolumeCell,
} from "./RankTrackingTableParts";
import type { SelectionAnchor } from "@/client/components/table/tableSelection";

export const RANK_TRACKING_HEADER_CLASS =
  "text-xs uppercase tracking-wide text-muted-foreground";

type Translate = ReturnType<typeof useI18n>["t"];

const RIGHT_ALIGNED = {
  headerClassName: "text-right",
  cellClassName: "text-right tabular-nums",
} as const;

// Local configs fetch volume scoped to the tracked city, so the header must
// say which number the user is looking at — national volume can overstate
// local demand by orders of magnitude.
function makeVolumeColumn(
  locationLabel: string | undefined,
  t: Translate,
): ColumnDef<RankTrackingRow> {
  return {
    id: "volume",
    accessorFn: (row) => row.searchVolume ?? undefined,
    header: ({ column }) => (
      <SortableHeader
        column={column}
        label={
          locationLabel
            ? t("widgets.rankTable.columns.localVolume")
            : t("widgets.rankTable.columns.volume")
        }
        title={
          locationLabel
            ? t("widgets.rankTable.tooltips.localVolume", {
                location: locationLabel,
              })
            : t("widgets.rankTable.tooltips.volume")
        }
        className={RANK_TRACKING_HEADER_CLASS}
        align="right"
      />
    ),
    size: 90,
    cell: ({ getValue }) => (
      <VolumeCell value={getValue<number | undefined>() ?? null} />
    ),
    sortUndefined: "last",
    meta: RIGHT_ALIGNED,
  };
}

function makeKdColumn(t: Translate): ColumnDef<RankTrackingRow> {
  return {
    id: "kd",
    accessorFn: (row) => row.keywordDifficulty ?? undefined,
    header: ({ column }) => (
      <SortableHeader
        column={column}
        label={t("widgets.rankTable.columns.kd")}
        title={t("widgets.rankTable.tooltips.kd")}
        className={RANK_TRACKING_HEADER_CLASS}
        align="right"
      />
    ),
    size: 70,
    cell: ({ getValue }) => (
      <ScoreBadge value={getValue<number | undefined>() ?? null} />
    ),
    sortUndefined: "last",
    meta: { headerClassName: "text-right", cellClassName: "text-right" },
  };
}

function makeCpcColumn(t: Translate): ColumnDef<RankTrackingRow> {
  return {
    id: "cpc",
    accessorFn: (row) => row.cpc ?? undefined,
    header: ({ column }) => (
      <SortableHeader
        column={column}
        label={t("widgets.rankTable.columns.cpc")}
        title={t("widgets.rankTable.tooltips.cpc")}
        className={RANK_TRACKING_HEADER_CLASS}
        align="right"
      />
    ),
    size: 80,
    cell: ({ getValue }) => (
      <CpcCell value={getValue<number | undefined>() ?? null} />
    ),
    sortUndefined: "last",
    meta: RIGHT_ALIGNED,
  };
}

// Hidden column. The table always sorts by it first, so pinned keywords stay
// on top and each group keeps the sort the user picked.
export const PINNED_COLUMN_ID = "pinned";

const pinnedColumn: ColumnDef<RankTrackingRow> = {
  id: PINNED_COLUMN_ID,
  accessorFn: (row) => (row.pinned ? 0 : 1),
};

type RankTrackingActions = {
  selectAnchorRef: MutableRefObject<SelectionAnchor | null>;
  onKeywordClick: (row: RankTrackingRow) => void;
  onSetPinned: (vars: { trackingKeywordId: string; pinned: boolean }) => void;
};

function makeKeywordColumn(
  actions: RankTrackingActions | undefined,
  t: Translate,
): ColumnDef<RankTrackingRow> {
  return {
    id: "keyword",
    accessorKey: "keyword",
    header: ({ column }) => (
      <SortableHeader
        column={column}
        label={t("widgets.rankTable.columns.keyword")}
        title={t("widgets.rankTable.tooltips.keyword")}
        className={RANK_TRACKING_HEADER_CLASS}
      />
    ),
    cell: ({ row }) => (
      <div className="flex items-center gap-1.5">
        {actions ? (
          <>
            <PinButton
              pinned={row.original.pinned}
              onClick={() =>
                actions.onSetPinned({
                  trackingKeywordId: row.original.trackingKeywordId,
                  pinned: !row.original.pinned,
                })
              }
            />
            <button
              type="button"
              className="text-left font-medium decoration-dotted underline-offset-2 hover:underline"
              onClick={() => actions.onKeywordClick(row.original)}
              title={t("widgets.rankTable.viewPositionHistory")}
            >
              {row.original.keyword}
            </button>
          </>
        ) : (
          <span className="font-medium">{row.original.keyword}</span>
        )}
        {row.original.matchCase && (
          <Badge
            variant="secondary"
            size="sm"
            className="cursor-help"
            title={t("widgets.rankTable.matchCaseTooltip")}
          >
            Aa
          </Badge>
        )}
      </div>
    ),
    sortingFn: "alphanumeric",
  };
}

function PinButton({
  pinned,
  onClick,
}: {
  pinned: boolean;
  onClick: () => void;
}) {
  const { t } = useI18n();
  const label = pinned
    ? t("widgets.rankTable.unpinKeyword")
    : t("widgets.rankTable.pinKeyword");
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pinned}
      title={label}
      className={
        pinned ? "text-amber-500 hover:text-amber-600" : "text-muted-foreground"
      }
    >
      <Star className={pinned ? "fill-current" : undefined} />
    </Button>
  );
}

function makeDeviceColumn(
  device: "desktop" | "mobile",
  t: Translate,
): ColumnDef<RankTrackingRow> {
  const id = device === "desktop" ? "desktopPosition" : "mobilePosition";
  return {
    id,
    accessorFn: (row) => row[device].position ?? undefined,
    header: ({ column }) => (
      <SortableHeader
        column={column}
        label={t("widgets.rankTable.columns.position")}
        title={t("widgets.rankTable.tooltips.position")}
        className={RANK_TRACKING_HEADER_CLASS}
      />
    ),
    size: 120,
    maxSize: 140,
    cell: ({ row }) => <DeviceRankCell result={row.original[device]} />,
    sortUndefined: "last",
  };
}

function makeUrlColumn(
  device: "desktop" | "mobile",
  domain: string,
  t: Translate,
): ColumnDef<RankTrackingRow> {
  return {
    id: device === "desktop" ? "desktopUrl" : "mobileUrl",
    enableSorting: false,
    header: () => (
      <span
        className="cursor-help text-xs font-medium tracking-wide uppercase text-muted-foreground"
        title={t("widgets.rankTable.tooltips.url")}
      >
        {t("widgets.rankTable.columns.url")}
      </span>
    ),
    size: 240,
    cell: ({ row }) => (
      <DeviceUrlCell result={row.original[device]} domain={domain} />
    ),
  };
}

function makeSerpColumn(
  device: "desktop" | "mobile",
  t: Translate,
): ColumnDef<RankTrackingRow> {
  return {
    id: device === "desktop" ? "desktopSerp" : "mobileSerp",
    enableSorting: false,
    header: () => (
      <span
        className="cursor-help text-xs font-medium tracking-wide uppercase text-muted-foreground"
        title={t("widgets.rankTable.tooltips.serp")}
      >
        {t("widgets.rankTable.columns.serpFeatures")}
      </span>
    ),
    cell: ({ row }) => {
      const features = row.original[device].serpFeatures;
      if (features.length === 0) return null;
      return <SerpFeatureTags features={features} />;
    },
  };
}

/** Without `actions` the table is read-only: no selection, pins or history. */
export function useRankTrackingColumns(options: {
  showDesktop: boolean;
  showMobile: boolean;
  domain: string;
  actions?: RankTrackingActions;
  locationName?: string | null;
}): ColumnDef<RankTrackingRow>[] {
  const { showDesktop, showMobile, domain, actions, locationName } = options;
  const { t } = useI18n();
  const locationLabel = locationName
    ? formatLocationLabel(locationName, 2)
    : undefined;
  return useMemo(() => {
    const cols: ColumnDef<RankTrackingRow>[] = [pinnedColumn];
    if (actions) {
      cols.push(makeSelectionColumn<RankTrackingRow>(actions.selectAnchorRef));
    }
    cols.push(makeKeywordColumn(actions, t));
    if (showDesktop) {
      cols.push(makeDeviceColumn("desktop", t));
      cols.push(makeUrlColumn("desktop", domain, t));
    }
    if (showMobile) {
      cols.push(makeDeviceColumn("mobile", t));
      cols.push(makeUrlColumn("mobile", domain, t));
    }
    cols.push(
      makeVolumeColumn(locationLabel, t),
      makeKdColumn(t),
      makeCpcColumn(t),
    );
    if (showDesktop) {
      cols.push(makeSerpColumn("desktop", t));
    }
    if (showMobile) {
      cols.push(makeSerpColumn("mobile", t));
    }
    return cols;
  }, [showDesktop, showMobile, domain, actions, locationLabel, t]);
}
