import type { Dispatch, SetStateAction } from "react";
import { Checkbox } from "@/client/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { useI18n } from "@/client/i18n/core";
import { safeHttpUrl } from "@/shared/safe-url";
import type { SearchConsoleData } from "@/shared/mcp-contracts";

type Row = NonNullable<SearchConsoleData["rows"]>[number] & { index: number };

const DIMENSION_KEYS = {
  query: "widgets.searchConsole.table.dimension.query",
  page: "widgets.searchConsole.table.dimension.page",
  country: "widgets.searchConsole.table.dimension.country",
  device: "widgets.searchConsole.table.dimension.device",
  date: "widgets.searchConsole.table.dimension.date",
  searchAppearance: "widgets.searchConsole.table.dimension.searchAppearance",
} as const;

type DimensionKey = keyof typeof DIMENSION_KEYS;

function isDimensionKey(value: string): value is DimensionKey {
  return Object.hasOwn(DIMENSION_KEYS, value);
}

export function SearchConsoleTable({
  matching,
  dimensions,
  selected,
  setSelected,
  drill,
  busy,
  selectable,
}: {
  matching: Row[];
  dimensions: string[];
  selected: Set<number>;
  setSelected: Dispatch<SetStateAction<Set<number>>>;
  drill: (page: string) => void;
  busy: boolean;
  /** Rows can be picked to save or send to the assistant. */
  selectable: boolean;
}) {
  const { t, formatNumber } = useI18n();
  const queryIndex = dimensions.indexOf("query");
  const showSelection = selectable && queryIndex >= 0;
  const pageIndex = dimensions.indexOf("page");
  const dimensionHeading =
    dimensions
      .map((dimension) =>
        isDimensionKey(dimension) ? t(DIMENSION_KEYS[dimension]) : dimension,
      )
      .join(" / ") || t("widgets.searchConsole.table.result");

  return (
    <Table>
      <TableHeader>
        <TableRow>
          {showSelection && <TableHead className="w-8" />}
          <TableHead>{dimensionHeading}</TableHead>
          <TableHead className="text-right">
            {t("widgets.searchConsole.table.impressions")}
          </TableHead>
          <TableHead className="text-right">
            {t("widgets.searchConsole.table.clicks")}
          </TableHead>
          <TableHead className="text-right">
            {t("widgets.searchConsole.table.ctr")}
          </TableHead>
          <TableHead className="text-right">
            {t("widgets.searchConsole.table.position")}
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {matching.map((row) => (
          <TableRow
            key={row.index}
            data-state={selected.has(row.index) ? "selected" : undefined}
          >
            {showSelection && (
              <TableCell>
                <Checkbox
                  checked={selected.has(row.index)}
                  aria-label={t("widgets.table.selectItem", {
                    item:
                      row.keys?.[queryIndex] ??
                      t("widgets.searchConsole.table.result"),
                  })}
                  onCheckedChange={(checked) =>
                    setSelected((current) => {
                      const next = new Set(current);
                      if (checked) next.add(row.index);
                      else next.delete(row.index);
                      return next;
                    })
                  }
                />
              </TableCell>
            )}
            <TableCell className="min-w-40 max-w-72 break-words">
              {row.keys?.map((key, index) =>
                index === pageIndex && safeHttpUrl(key) ? (
                  <button
                    key={index}
                    className="block break-all text-left text-primary hover:underline"
                    disabled={busy}
                    onClick={() => drill(key)}
                  >
                    {key}
                  </button>
                ) : (
                  <span key={index} className="block">
                    {key}
                  </span>
                ),
              )}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatNumber(row.impressions)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {formatNumber(row.clicks)}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {(row.ctr * 100).toFixed(1)}%
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {row.position?.toFixed(1) ?? "—"}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
