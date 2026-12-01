import { useMemo } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import type { OnChangeFn, SortingState } from "@tanstack/react-table";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import {
  DataTable,
  useDataTable,
  type DataTableFrameProps,
} from "@/client/components/table/DataTable";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { HelpLabel } from "@/client/components/HelpLabel";
import { useI18n } from "@/client/i18n";
import type { TopPageRow } from "./backlinksPageTypes";
import type { TopPagesSortField } from "@/types/schemas/backlinks";
import { formatNumber } from "./backlinksPageUtils";

const columnHelper = createColumnHelper<TopPageRow>();

export function TopPagesTable({
  rows,
  sorting,
  onSortingChange,
  ...frame
}: DataTableFrameProps & {
  rows: TopPageRow[];
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
}) {
  const { t, locale } = useI18n();
  // Column ids map to server-side sort fields; sorting re-queries DataForSEO
  // across all pages, not just the loaded page of results.
  const columns = useMemo(
    () => [
      columnHelper.accessor("page", {
        id: "page",
        enableSorting: false,
        meta: { cellClassName: "min-w-80" },
        header: () => (
          <HelpLabel
            label={t("backlinks.columns.page")}
            helpText={t("backlinks.tooltips.topPage")}
          />
        ),
        cell: ({ getValue }) => {
          const page = getValue();
          return page ? (
            <SafeExternalLink
              url={page}
              label={page}
              className="inline-flex items-center gap-1 break-all underline-offset-4 hover:underline"
            />
          ) : (
            "-"
          );
        },
      }),
      columnHelper.accessor("backlinks", {
        id: "backlinks" satisfies TopPagesSortField,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("backlinks.columns.backlinks")}
            helpText={t("backlinks.tooltips.topPageBacklinks")}
          />
        ),
        cell: ({ getValue }) => formatNumber(getValue(), locale),
        sortDescFirst: true,
      }),
      columnHelper.accessor("referringDomains", {
        id: "referringDomains" satisfies TopPagesSortField,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("backlinks.columns.referringDomains")}
            helpText={t("backlinks.tooltips.topPageReferringDomains")}
          />
        ),
        cell: ({ getValue }) => formatNumber(getValue(), locale),
        sortDescFirst: true,
      }),
      columnHelper.accessor("rank", {
        id: "rank" satisfies TopPagesSortField,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("backlinks.columns.rank")}
            helpText={t("backlinks.tooltips.topPageRank")}
          />
        ),
        cell: ({ getValue }) => formatNumber(getValue(), locale),
        sortDescFirst: true,
      }),
      columnHelper.accessor("brokenBacklinks", {
        id: "brokenBacklinks" satisfies TopPagesSortField,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("backlinks.columns.brokenBacklinks")}
            helpText={t("backlinks.tooltips.topPageBrokenBacklinks")}
          />
        ),
        cell: ({ getValue }) => formatNumber(getValue(), locale),
        sortDescFirst: true,
      }),
    ],
    [locale, t],
  );

  const table = useDataTable({
    data: rows,
    columns,
    state: { sorting },
    onSortingChange,
    manualSorting: true,
  });

  return (
    <DataTable
      table={table}
      empty={{ title: t("backlinks.topPages.empty") }}
      {...frame}
    />
  );
}
