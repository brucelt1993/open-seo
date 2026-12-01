import type { getLocalScan } from "@/serverFunctions/local-seo";
import { EmptyState } from "@/client/components/EmptyState";
import {
  Card,
  CardAction,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { useI18n, type tSync } from "@/client/i18n";
import { type DistanceUnit } from "@/shared/distance-unit";
import { LocalPointStatus, localPointOffsetKm } from "@/shared/local-seo";
import { formatLocalDistance } from "./localAreas";
import type { LocalGridDisplayPoint } from "./LocalRankGrid";
import { useDistanceUnit } from "./useDistanceUnit";

type PointResult = Awaited<ReturnType<typeof getLocalScan>>["results"][number];

export function LocalPointResults({
  point,
  results,
  cid,
  placeId,
  center,
}: {
  point: LocalGridDisplayPoint;
  results: PointResult[];
  cid: string | null;
  placeId: string | null;
  /** The center of this check's grid. The tracker's center can move later. */
  center: { latitude: number; longitude: number };
}) {
  const { t, formatNumber } = useI18n();
  const unit = useDistanceUnit();
  return (
    <Card className="h-full min-h-0 min-w-0 gap-0 overflow-hidden py-0 shadow-none">
      <CardHeader className="shrink-0 items-center gap-2 px-4 py-3">
        <CardTitle className="text-sm">
          {t("localSeo.pointResults.title")}
        </CardTitle>
        <CardAction className="row-span-1 self-center text-xs text-muted-foreground">
          {searchedFrom(point, center, unit, t, formatNumber)}
        </CardAction>
      </CardHeader>
      <div className="min-h-0 flex-1 overflow-y-auto border-t border-border">
        {point.status !== LocalPointStatus.Completed ? (
          <EmptyState
            variant="plain"
            title={
              point.status === LocalPointStatus.Pending
                ? t("localSeo.pointResults.pendingTitle")
                : t("localSeo.pointResults.failedTitle")
            }
            description={
              point.status === LocalPointStatus.Pending
                ? t("localSeo.pointResults.pendingDescription")
                : t("localSeo.pointResults.failedDescription")
            }
          />
        ) : results.length === 0 ? (
          <EmptyState
            variant="plain"
            title={t("localSeo.pointResults.emptyTitle")}
            description={t("localSeo.pointResults.emptyDescription")}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("localSeo.pointResults.columns.rank")}</TableHead>
                <TableHead>
                  {t("localSeo.pointResults.columns.business")}
                </TableHead>
                <TableHead>
                  {t("localSeo.pointResults.columns.reviews")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result) => (
                <TableRow
                  key={result.id}
                  data-state={
                    (cid != null && result.cid === cid) ||
                    (placeId != null && result.placeId === placeId)
                      ? "selected"
                      : undefined
                  }
                >
                  <TableCell className="font-mono">
                    {formatNumber(result.rank)}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{result.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {result.address}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p>
                      {result.rating == null
                        ? "—"
                        : `${formatNumber(result.rating)} ★`}
                    </p>
                    <p className="text-muted-foreground">
                      {result.reviews != null
                        ? formatNumber(result.reviews)
                        : "—"}
                    </p>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </Card>
  );
}

/** Where a point's search ran, e.g. "Searched 2 km north, 2 km west of the center". */
function searchedFrom(
  point: LocalGridDisplayPoint,
  center: { latitude: number; longitude: number },
  unit: DistanceUnit,
  t: typeof tSync,
  formatNumber: (value: number) => string,
) {
  const { north, east } = localPointOffsetKm(center, point);
  const parts = [
    north
      ? t(
          north > 0
            ? "localSeo.pointResults.offset.north"
            : "localSeo.pointResults.offset.south",
          {
            distance: formatLocalDistance(
              Math.abs(north),
              unit,
              formatNumber,
              t,
            ),
          },
        )
      : null,
    east
      ? t(
          east > 0
            ? "localSeo.pointResults.offset.east"
            : "localSeo.pointResults.offset.west",
          {
            distance: formatLocalDistance(
              Math.abs(east),
              unit,
              formatNumber,
              t,
            ),
          },
        )
      : null,
  ].filter((part): part is string => part !== null);
  return parts.length
    ? t("localSeo.pointResults.searchedOffset", {
        offsets: parts.join(t("localSeo.pointResults.offsetSeparator")),
      })
    : t("localSeo.pointResults.searchedCenter");
}
