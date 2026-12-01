import { useMemo, type ComponentProps } from "react";
import { ExternalPage } from "./siteTabParts";
import type { ColumnDef } from "@tanstack/react-table";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { useI18n } from "@/client/i18n";
import { DashboardDataTable } from "./DashboardDataTable";

type Keyword = {
  query: string;
  page?: string;
  clicks: number;
  impressions: number;
  position: number;
};

export function DashboardKeywordTable({
  rows,
  showPages = false,
  sortBy = "impressions",
  ...tableProps
}: {
  rows: Keyword[];
  showPages?: boolean;
  sortBy?: "impressions" | "clicks";
} & Pick<
  ComponentProps<typeof DashboardDataTable>,
  "tabs" | "resetKey" | "isLoading" | "error" | "empty"
>) {
  const { t, formatNumber } = useI18n();
  const columns = useMemo<ColumnDef<Keyword>[]>(() => {
    const queryColumn: ColumnDef<Keyword> = {
      accessorKey: "query",
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("dashboard.columns.keyword")}
        />
      ),
      filterFn: "includesString",
    };
    const pageColumn: ColumnDef<Keyword> = {
      accessorKey: "page",
      header: t("dashboard.columns.page"),
      filterFn: "includesString",
      cell: ({ row }) => <ExternalPage url={row.original.page ?? null} />,
    };
    const metricColumns = (["impressions", "clicks", "position"] as const).map(
      (id) =>
        ({
          accessorKey: id,
          header: ({ column }) => (
            <SortableHeader
              column={column}
              label={
                id === "position"
                  ? t("dashboard.columns.avgPosition")
                  : id === "clicks"
                    ? t("dashboard.metrics.clicks")
                    : t("dashboard.metrics.impressions")
              }
              align="right"
            />
          ),
          cell: ({ getValue }) =>
            id === "position"
              ? Number(getValue()).toFixed(1)
              : formatNumber(Number(getValue())),
          filterFn: "inNumberRange",
          meta: {
            headerClassName: "text-right",
            cellClassName: "text-right tabular-nums",
          },
        }) satisfies ColumnDef<Keyword>,
    );
    return showPages
      ? [queryColumn, pageColumn, ...metricColumns]
      : [queryColumn, ...metricColumns];
  }, [formatNumber, showPages, t]);

  return (
    <DashboardDataTable
      {...tableProps}
      rows={rows}
      columns={columns}
      initialSorting={[{ id: sortBy, desc: true }]}
      filters={[
        { id: "query", label: t("dashboard.columns.keyword"), kind: "text" },
        ...(showPages
          ? [
              {
                id: "page",
                label: t("dashboard.columns.page"),
                kind: "text" as const,
              },
            ]
          : []),
        {
          id: "impressions",
          label: t("dashboard.metrics.impressions"),
          kind: "number",
        },
        { id: "clicks", label: t("dashboard.metrics.clicks"), kind: "number" },
        {
          id: "position",
          label: t("dashboard.metrics.avgPosition"),
          kind: "number",
        },
      ]}
    />
  );
}
