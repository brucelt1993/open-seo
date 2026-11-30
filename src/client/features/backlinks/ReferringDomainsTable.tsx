import { createColumnHelper } from "@tanstack/react-table";
import type { OnChangeFn, SortingState } from "@tanstack/react-table";
import { useMemo } from "react";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import {
  DataTable,
  useDataTable,
  type DataTableFrameProps,
} from "@/client/components/table/DataTable";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { HelpLabel } from "@/client/components/HelpLabel";
import { useI18n, type AppLocale, type tSync } from "@/client/i18n";
import type { ReferringDomainRow } from "./backlinksPageTypes";
import type { ReferringDomainsSortField } from "@/types/schemas/backlinks";
import {
  formatCompactDate,
  formatDecimal,
  formatNumber,
} from "./backlinksPageUtils";
import type { DomainRatings } from "./useAhrefsDomainRatings";

const columnHelper = createColumnHelper<ReferringDomainRow>();

/**
 * Columns for the referring domains table. When `domainRatings` is provided
 * (the user clicked "Ahrefs DR"), an Ahrefs DR column is inserted after Rank;
 * otherwise it stays hidden. DR is loaded client-side from Ahrefs, so it can't
 * participate in server-side sorting.
 */
function buildReferringDomainColumns(
  domainRatings: DomainRatings | null,
  t: typeof tSync,
  locale: AppLocale,
) {
  // Column ids map to server-side sort fields; sorting re-queries DataForSEO
  // across all referring domains, not just the loaded page.
  const baseColumns = [
    columnHelper.accessor("domain", {
      id: "domain" satisfies ReferringDomainsSortField,
      meta: { cellClassName: "font-medium break-all" },
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("backlinks.columns.domain")}
          helpText={t("backlinks.tooltips.referringDomain")}
        />
      ),
      cell: ({ getValue }) => {
        const domain = getValue();
        if (!domain) return "-";
        return (
          <SafeExternalLink
            url={getDomainWebsiteHref(domain)}
            label={domain}
            className="inline-flex items-center gap-1 break-all text-primary underline-offset-4 hover:underline"
          />
        );
      },
    }),
    columnHelper.accessor("backlinks", {
      id: "backlinks" satisfies ReferringDomainsSortField,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("backlinks.columns.backlinks")}
          helpText={t("backlinks.tooltips.domainBacklinks")}
        />
      ),
      cell: ({ getValue }) => formatNumber(getValue(), locale),
      sortDescFirst: true,
    }),
    columnHelper.accessor("referringPages", {
      id: "referringPages" satisfies ReferringDomainsSortField,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("backlinks.columns.referringPages")}
          helpText={t("backlinks.tooltips.domainReferringPages")}
        />
      ),
      cell: ({ getValue }) => formatNumber(getValue(), locale),
      sortDescFirst: true,
    }),
    columnHelper.accessor("rank", {
      id: "rank" satisfies ReferringDomainsSortField,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("backlinks.columns.rank")}
          helpText={t("backlinks.tooltips.domainRank")}
        />
      ),
      cell: ({ getValue }) => formatNumber(getValue(), locale),
      sortDescFirst: true,
    }),
    columnHelper.accessor("spamScore", {
      id: "spamScore" satisfies ReferringDomainsSortField,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("backlinks.columns.spam")}
          helpText={t("backlinks.tooltips.domainSpam")}
        />
      ),
      cell: ({ getValue }) => formatDecimal(getValue(), locale),
      sortDescFirst: true,
    }),
    columnHelper.accessor("firstSeen", {
      id: "firstSeen" satisfies ReferringDomainsSortField,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("backlinks.columns.firstSeen")}
          helpText={t("backlinks.tooltips.domainFirstSeen")}
        />
      ),
      cell: ({ getValue }) => formatCompactDate(getValue(), locale),
      sortDescFirst: true,
    }),
    columnHelper.accessor("brokenBacklinks", {
      id: "brokenBacklinks" satisfies ReferringDomainsSortField,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("backlinks.columns.issues")}
          helpText={t("backlinks.tooltips.domainIssues")}
        />
      ),
      cell: ({ row }) => (
        <div className="text-sm">
          <div>
            {t("backlinks.table.brokenLinksCount", {
              count: formatNumber(row.original.brokenBacklinks, locale),
            })}
          </div>
          <div className="text-muted-foreground">
            {t("backlinks.table.brokenPagesCount", {
              count: formatNumber(row.original.brokenPages, locale),
            })}
          </div>
        </div>
      ),
      sortDescFirst: true,
    }),
  ];

  if (!domainRatings) return baseColumns;

  const ratings = domainRatings;
  const drColumn = columnHelper.display({
    id: "ahrefsDr",
    header: () => (
      <HelpLabel
        label={t("backlinks.actions.ahrefsDr")}
        helpText={t("backlinks.tooltips.referringDomainAhrefsDr")}
      />
    ),
    cell: ({ row }) => {
      const domain = row.original.domain;
      const dr = domain ? (ratings[domain] ?? null) : null;
      return dr == null ? "-" : formatDecimal(dr, locale);
    },
  });

  const insertAt = baseColumns.findIndex((column) => column.id === "rank") + 1;
  return [
    ...baseColumns.slice(0, insertAt),
    drColumn,
    ...baseColumns.slice(insertAt),
  ];
}

function getDomainWebsiteHref(domain: string) {
  try {
    return new URL(domain).toString();
  } catch {
    return `https://${domain}`;
  }
}

export function ReferringDomainsTable({
  rows,
  domainRatings,
  sorting,
  onSortingChange,
  ...frame
}: DataTableFrameProps & {
  rows: ReferringDomainRow[];
  domainRatings: DomainRatings | null;
  sorting: SortingState;
  onSortingChange: OnChangeFn<SortingState>;
}) {
  const { t, locale } = useI18n();
  const columns = useMemo(
    () => buildReferringDomainColumns(domainRatings, t, locale),
    [domainRatings, locale, t],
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
      empty={{ title: t("backlinks.referringDomains.empty") }}
      {...frame}
    />
  );
}
