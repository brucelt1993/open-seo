import { tSync } from "@/client/i18n";
import { formatExportTimestamp } from "@/client/lib/db-timestamp";
import { exportRows } from "@/client/lib/exportRows";
import { captureClientEvent } from "@/client/lib/posthog";
import { formatLocationLabel } from "@/shared/keyword-locations";
import type { RankTrackingRow } from "@/types/schemas/rank-tracking";

/** Numeric change for CSV export — numbers bypass the CSV formula-injection sanitizer */
export function csvChange(
  current: number | null,
  previous: number | null,
  t: typeof tSync = tSync,
): number | string {
  if (previous === null) {
    return current !== null ? t("rankTracking.export.changeNew") : "";
  }
  if (current === null) return t("rankTracking.export.changeLost");
  return previous - current;
}

function buildRankTrackingExport(
  sorted: RankTrackingRow[],
  showDesktop: boolean,
  showMobile: boolean,
  locationName?: string | null,
  t: typeof tSync = tSync,
): { headers: string[]; rows: (string | number)[][] } {
  const headers = [
    t("rankTracking.export.keyword"),
    // Exports lack the table's tooltip, so name the city inline.
    locationName
      ? t("rankTracking.export.localVolume", {
          location: formatLocationLabel(locationName, 2),
        })
      : t("rankTracking.export.volume"),
    t("rankTracking.export.kd"),
    t("rankTracking.export.cpc"),
    ...(showDesktop
      ? [
          t("rankTracking.export.desktopPosition"),
          t("rankTracking.export.desktopChange"),
          t("rankTracking.export.desktopUrl"),
          t("rankTracking.export.desktopSerpFeatures"),
          t("rankTracking.export.desktopCheckedAt"),
        ]
      : []),
    ...(showMobile
      ? [
          t("rankTracking.export.mobilePosition"),
          t("rankTracking.export.mobileChange"),
          t("rankTracking.export.mobileUrl"),
          t("rankTracking.export.mobileSerpFeatures"),
          t("rankTracking.export.mobileCheckedAt"),
        ]
      : []),
  ];
  // Emit empty cells (not "Not ranking" strings) so Sheets infers a numeric
  // column type and the user can sort by position.
  const rows = sorted.map((row) => [
    row.keyword,
    row.searchVolume ?? "",
    row.keywordDifficulty ?? "",
    row.cpc ?? "",
    ...(showDesktop
      ? [
          row.desktop.position ?? "",
          csvChange(row.desktop.position, row.desktop.previousPosition, t),
          row.desktop.rankingUrl ?? "",
          row.desktop.serpFeatures.join(", "),
          row.desktop.checkedAt
            ? formatExportTimestamp(row.desktop.checkedAt)
            : "",
        ]
      : []),
    ...(showMobile
      ? [
          row.mobile.position ?? "",
          csvChange(row.mobile.position, row.mobile.previousPosition, t),
          row.mobile.rankingUrl ?? "",
          row.mobile.serpFeatures.join(", "),
          row.mobile.checkedAt
            ? formatExportTimestamp(row.mobile.checkedAt)
            : "",
        ]
      : []),
  ]);
  return { headers, rows };
}

export function exportRankTracking(args: {
  format: "csv" | "sheets";
  rows: RankTrackingRow[];
  showDesktop: boolean;
  showMobile: boolean;
  domain: string;
  locationName?: string | null;
  scope?: "selection";
  t?: typeof tSync;
}) {
  const { format, scope, t = tSync } = args;
  const { headers, rows } = buildRankTrackingExport(
    args.rows,
    args.showDesktop,
    args.showMobile,
    args.locationName,
    t,
  );
  // CSV file download keeps cents-formatted CPC for human readability;
  // clipboard/Sheets export uses raw numbers (see buildRankTrackingExport).
  const exportedRows =
    format === "csv"
      ? rows.map((row) =>
          row.map((cell, idx) =>
            idx === 3 && typeof cell === "number" ? cell.toFixed(2) : cell,
          ),
        )
      : rows;
  void exportRows({
    format,
    feature: "rank_tracking",
    headers,
    rows: exportedRows,
    filename: `rank-tracking-${args.domain}${scope ? "-selected" : ""}`,
    scope,
  });
  if (format === "csv" && rows.length > 0) {
    captureClientEvent("rank_tracking:export_csv", scope ? { scope } : {});
  }
}
