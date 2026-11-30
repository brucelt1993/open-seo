import { entries } from "remeda";
import { formatNumber as formatLocaleNumber, tSync } from "@/client/i18n";
import { DistanceUnit } from "@/shared/distance-unit";

const KM_PER_MILE = 1.609344;

// Grid size and spacing as the area a customer would recognize. The width is
// (gridSize - 1) × spacing, and each point is one paid search per keyword.
export const LOCAL_AREAS = {
  neighborhood: {
    nameKey: "localSeo.areas.neighborhood",
    gridSize: 3,
    spacingKm: 1,
  },
  town: { nameKey: "localSeo.areas.town", gridSize: 3, spacingKm: 2 },
  city: { nameKey: "localSeo.areas.city", gridSize: 5, spacingKm: 2 },
  metro: { nameKey: "localSeo.areas.metro", gridSize: 5, spacingKm: 5 },
} as const;
export type LocalArea = keyof typeof LOCAL_AREAS;

/** Formats a km distance using the user's unit preference and active locale. */
export function formatLocalDistance(
  km: number,
  unit: DistanceUnit,
  formatNumber: (value: number) => string = (value) =>
    formatLocaleNumber(value),
  t: typeof tSync = tSync,
): string {
  const rounded =
    unit === DistanceUnit.Mi
      ? Number((km / KM_PER_MILE).toFixed(1))
      : Number(km.toFixed(2));
  const unitLabel = t(
    unit === DistanceUnit.Mi ? "localSeo.units.mi" : "localSeo.units.km",
  );
  return `${formatNumber(rounded)} ${unitLabel}`;
}

/** Picker items, e.g. "Town · 4 km wide · 9 points". */
export function localAreaItems(
  unit: DistanceUnit,
  t: typeof tSync = tSync,
  formatNumber: (value: number) => string = (value) =>
    formatLocaleNumber(value),
) {
  return entries(LOCAL_AREAS).map(([value, area]) => ({
    value,
    label: t("localSeo.areas.pickerLabel", {
      name: t(area.nameKey),
      distance: formatLocalDistance(
        (area.gridSize - 1) * area.spacingKm,
        unit,
        formatNumber,
        t,
      ),
      points: formatNumber(area.gridSize * area.gridSize),
    }),
  }));
}

/** Localized area summary, e.g. "9 points across 4 km". */
export function formatLocalAreaLabel(
  grid: { gridSize: number; spacingKm: number },
  unit: DistanceUnit,
  t: typeof tSync = tSync,
  formatNumber: (value: number) => string = (value) =>
    formatLocaleNumber(value),
): string {
  return t("localSeo.areas.summaryLabel", {
    points: formatNumber(grid.gridSize * grid.gridSize),
    distance: formatLocalDistance(
      (grid.gridSize - 1) * grid.spacingKm,
      unit,
      formatNumber,
      t,
    ),
  });
}

/** The area a tracker's grid matches, or null for a grid saved before areas
 *  replaced free-form grid settings. */
export function localAreaOf(grid: { gridSize: number; spacingKm: number }) {
  return (
    entries(LOCAL_AREAS).find(
      ([, area]) =>
        area.gridSize === grid.gridSize && area.spacingKm === grid.spacingKm,
    )?.[0] ?? null
  );
}
