import { useQuery } from "@tanstack/react-query";
import { QueryError } from "@/client/components/QueryState";
import { DataTableTabs } from "@/client/components/table/DataTableToolbar";
import type { ColumnDef } from "@tanstack/react-table";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { DashboardDataTable } from "./DashboardDataTable";
import { useMemo, useState, type ComponentProps } from "react";
import { TabsTrigger } from "@/client/components/ui/tabs";
import { useI18n, type TranslationKey } from "@/client/i18n";
import { getDashboardBacklinks } from "@/serverFunctions/dashboard";
import { Freshness, ExternalPage } from "./siteTabParts";
const KINDS = ["new", "lost", "all"] as const;
type Kind = (typeof KINDS)[number];

const DESCRIPTION_KEYS = {
  new: "dashboard.backlinksTab.descriptions.new",
  lost: "dashboard.backlinksTab.descriptions.lost",
  all: "dashboard.backlinksTab.descriptions.all",
} as const satisfies Record<Kind, TranslationKey>;

const EMPTY_KEYS = {
  new: "dashboard.backlinksTab.empty.new",
  lost: "dashboard.backlinksTab.empty.lost",
  all: "dashboard.backlinksTab.empty.all",
} as const satisfies Record<Kind, TranslationKey>;

export function DashboardBacklinks({
  projectId,
  domain,
}: {
  projectId: string;
  domain: string;
}) {
  const { t } = useI18n();
  const [kind, setKind] = useState<Kind>("new");
  const query = useQuery({
    queryKey: ["dashboardBacklinks", projectId, domain, kind],
    queryFn: () => getDashboardBacklinks({ data: { projectId, kind } }),
    staleTime: 86400_000,
    retry: false,
  });
  return (
    <DashboardBacklinkTable
      rows={query.data?.value ?? []}
      kind={kind}
      isLoading={query.isPending}
      error={
        query.isError ? (
          <QueryError
            error={query.error}
            fallback={t("dashboard.backlinksTab.loadError")}
            onRetry={() => void query.refetch()}
            isRetrying={query.isFetching}
          />
        ) : null
      }
      tabs={
        <DataTableTabs
          value={kind}
          onValueChange={(value) => {
            const next = KINDS.find((item) => item === value);
            if (next) setKind(next);
          }}
          description={
            <>
              {t(DESCRIPTION_KEYS[kind])}
              {query.data ? <Freshness {...query.data} /> : null}
            </>
          }
        >
          <TabsTrigger value="new">
            {t("dashboard.backlinksTab.tabs.new")}
          </TabsTrigger>
          <TabsTrigger value="lost">
            {t("dashboard.backlinksTab.tabs.lost")}
          </TabsTrigger>
          <TabsTrigger value="all">
            {t("dashboard.backlinksTab.tabs.all")}
          </TabsTrigger>
        </DataTableTabs>
      }
    />
  );
}

function formatBacklinkDate(
  timestamp: string | null | undefined,
  formatDate: ReturnType<typeof useI18n>["formatDate"],
): string {
  if (!timestamp) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(timestamp);
  if (!match) return timestamp;
  const [, y, m, d] = match;
  return formatDate(new Date(Number(y), Number(m) - 1, Number(d)), {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

type Backlink = Awaited<
  ReturnType<typeof getDashboardBacklinks>
>["value"][number];
function DashboardBacklinkTable({
  rows,
  kind,
  ...tableProps
}: {
  rows: Backlink[];
  kind: Kind;
} & Pick<
  ComponentProps<typeof DashboardDataTable>,
  "tabs" | "isLoading" | "error"
>) {
  const { t, formatDate, formatNumber } = useI18n();
  const columns = useMemo<ColumnDef<Backlink>[]>(
    () => [
      {
        id: "urlFrom",
        accessorFn: (row) => `${row.domainFrom ?? ""} ${row.urlFrom ?? ""}`,
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("dashboard.columns.referringPage")}
          />
        ),
        cell: ({ row }) => (
          <ExternalPage
            url={row.original.urlFrom}
            label={row.original.domainFrom}
          />
        ),
        filterFn: "includesString",
      },
      {
        accessorKey: "anchor",
        header: t("dashboard.columns.anchor"),
        cell: ({ row }) => (
          <span
            className="block max-w-48 truncate"
            title={row.original.anchor ?? undefined}
          >
            {row.original.anchor || "—"}
          </span>
        ),
        filterFn: "includesString",
      },
      {
        accessorKey: "urlTo",
        header: t("dashboard.columns.targetPage"),
        cell: ({ row }) => <ExternalPage url={row.original.urlTo} />,
        filterFn: "includesString",
      },
      {
        id: "follow",
        accessorFn: (row) => (row.isDofollow ? "Follow" : "Nofollow"),
        header: t("dashboard.columns.linkType"),
        cell: ({ row }) =>
          row.original.isDofollow
            ? t("dashboard.backlinksTab.linkType.follow")
            : t("dashboard.backlinksTab.linkType.nofollow"),
        filterFn: "equalsString",
      },
      {
        accessorKey: "domainFromRank",
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("dashboard.columns.domainRank")}
          />
        ),
        filterFn: "inNumberRange",
        cell: ({ row }) =>
          row.original.domainFromRank != null
            ? formatNumber(row.original.domainFromRank)
            : "—",
      },
      {
        accessorKey: "spamScore",
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={t("dashboard.columns.spamScore")}
          />
        ),
        filterFn: "inNumberRange",
        cell: ({ row }) =>
          row.original.spamScore != null
            ? formatNumber(row.original.spamScore)
            : "—",
      },
      {
        id: "date",
        accessorFn: (row) =>
          (kind === "lost" ? row.lastSeen : row.firstSeen)?.slice(0, 10) ?? "—",
        header: ({ column }) => (
          <SortableHeader
            column={column}
            label={
              kind === "lost"
                ? t("dashboard.columns.lastChecked")
                : t("dashboard.columns.firstDiscovered")
            }
          />
        ),
        cell: ({ row }) =>
          formatBacklinkDate(
            kind === "lost" ? row.original.lastSeen : row.original.firstSeen,
            formatDate,
          ),
      },
    ],
    [formatDate, formatNumber, kind, t],
  );
  return (
    <DashboardDataTable
      {...tableProps}
      resetKey={kind}
      rows={rows}
      empty={{
        title: t(EMPTY_KEYS[kind]),
      }}
      columns={columns}
      filters={[
        {
          id: "urlFrom",
          label: t("dashboard.columns.referringPage"),
          kind: "text",
        },
        {
          id: "anchor",
          label: t("dashboard.backlinksTab.filters.anchorText"),
          kind: "text",
        },
        {
          id: "urlTo",
          label: t("dashboard.columns.targetPage"),
          kind: "text",
        },
        {
          id: "follow",
          label: t("dashboard.columns.linkType"),
          kind: "follow",
        },
        {
          id: "domainFromRank",
          label: t("dashboard.columns.domainRank"),
          kind: "number",
        },
        {
          id: "spamScore",
          label: t("dashboard.columns.spamScore"),
          kind: "number",
        },
      ]}
    />
  );
}
