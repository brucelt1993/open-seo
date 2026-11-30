import { reverse, sortBy } from "remeda";
import { type tSync } from "@/client/i18n";
import type { CsvValue } from "@/client/lib/csv";
import {
  formatExportTimestamp,
  parseDbTimestamp,
} from "@/client/lib/db-timestamp";
import type { RankKeywordHistoryPoint } from "@/serverFunctions/rank-tracking";
import { csvChange } from "./RankTrackingExport";

export const DEVICE_COLOR: Record<"desktop" | "mobile", string> = {
  desktop: "#2563eb",
  mobile: "#e69f00",
};

export function deviceLabel(
  device: "desktop" | "mobile",
  t: typeof tSync,
): string {
  return t(
    device === "desktop"
      ? "rankTracking.devices.desktop"
      : "rankTracking.devices.mobile",
  );
}

export function deriveDevices(
  points: RankKeywordHistoryPoint[],
): Array<"desktop" | "mobile"> {
  const present = new Set(points.map((p) => p.device));
  return (["desktop", "mobile"] as const).filter((d) => present.has(d));
}

interface ChartRow extends Record<string, unknown> {
  checkedAt: number;
  desktop?: number;
  mobile?: number;
}

/**
 * Pivot flat rows into chart rows keyed by checkedAt (ms). A null position is
 * plotted at `serpDepth` so it renders inside the muted bottom band and the
 * line connects down to it (a drop), rather than leaving a silent gap.
 */
export function buildChartData(
  points: RankKeywordHistoryPoint[],
  serpDepth: number,
): ChartRow[] {
  const byTime = new Map<number, ChartRow>();
  for (const p of points) {
    const ts = parseDbTimestamp(p.checkedAt).getTime();
    const row = byTime.get(ts) ?? { checkedAt: ts };
    row[p.device] = p.position === null ? serpDepth : p.position;
    byTime.set(ts, row);
  }
  return sortBy([...byTime.values()], (row) => row.checkedAt);
}

interface HistoryRow {
  device: "desktop" | "mobile";
  checkedAt: string;
  position: number | null;
  previousPosition: number | null;
}

/**
 * One row per snapshot (newest first) with the previous-check position for the
 * same device, so the Δ column can reuse DeviceRankCell's 4-case logic.
 */
export function buildHistoryRows(
  points: RankKeywordHistoryPoint[],
): HistoryRow[] {
  const prevByDevice = new Map<"desktop" | "mobile", number | null>();
  const rows: HistoryRow[] = [];
  // points are oldest-first; walk forward to capture the prior position.
  for (const p of points) {
    const hadPrevious = prevByDevice.has(p.device);
    rows.push({
      device: p.device,
      checkedAt: p.checkedAt,
      position: p.position,
      previousPosition: hadPrevious
        ? (prevByDevice.get(p.device) ?? null)
        : null,
    });
    prevByDevice.set(p.device, p.position);
  }
  return reverse(rows);
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function historyExportRow(row: HistoryRow, t: typeof tSync): CsvValue[] {
  return [
    formatExportTimestamp(row.checkedAt),
    deviceLabel(row.device, t),
    row.position ?? "",
    csvChange(row.position, row.previousPosition, t),
  ];
}
