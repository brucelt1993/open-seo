import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Search, Tag } from "lucide-react";
import { CardShell } from "@/client/components/CardShell";
import { EmptyState } from "@/client/components/EmptyState";
import { Button } from "@/client/components/ui/button";
import { QueryState } from "@/client/components/QueryState";
import { GoogleConnectionCard } from "@/client/features/integrations/GoogleConnectionCard";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/client/components/ui/table";
import { getDashboardEmergingQueries } from "@/serverFunctions/dashboard";
import { useI18n } from "@/client/i18n";
import { Freshness, DashboardInfo } from "./siteTabParts";
import { cardTableClass, moreDetailsClass } from "./cardParts";

export function DashboardNewQueries({
  projectId,
  connected,
  siteUrl,
}: {
  projectId: string;
  connected: boolean;
  siteUrl: string | null;
}) {
  const { t, formatNumber } = useI18n();
  const query = useQuery({
    queryKey: ["dashboardEmergingQueries", projectId, siteUrl],
    queryFn: () => getDashboardEmergingQueries({ data: { projectId } }),
    enabled: connected,
    staleTime: 10 * 60_000,
    retry: false,
  });
  if (!connected) return null;
  return (
    <QueryState
      query={query}
      errorFallback={t("dashboard.newQueries.loadError")}
    >
      {(data) =>
        !data.value.connected ? (
          <GoogleConnectionCard
            provider="gsc"
            projectId={projectId}
            prominent
          />
        ) : (
          <CardShell
            title={t("dashboard.newQueries.title")}
            icon={<Tag className="size-5" />}
            titleInfo={
              <DashboardInfo label={t("dashboard.newQueries.aboutAriaLabel")}>
                <p>{t("dashboard.newQueries.aboutLine1")}</p>
                <p className="mt-2">{t("dashboard.newQueries.aboutLine2")}</p>
              </DashboardInfo>
            }
            action={
              <Link
                to="/p/$projectId"
                params={{ projectId }}
                search={{ tab: "keywords" }}
                className={moreDetailsClass}
                aria-label={t("dashboard.newQueries.viewAllAriaLabel")}
              >
                {t("dashboard.actions.viewAll")}
              </Link>
            }
          >
            <Freshness {...data} />
            {data.value.rows.length ? (
              <Table className={cardTableClass}>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("dashboard.columns.keyword")}</TableHead>
                    <TableHead className="text-right">
                      {t("dashboard.metrics.impressions")}
                    </TableHead>
                    <TableHead className="text-right">
                      {t("dashboard.metrics.clicks")}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.value.rows.slice(0, 5).map((row) => (
                    <TableRow key={row.query}>
                      <TableCell className="font-medium">{row.query}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatNumber(row.impressions)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatNumber(row.clicks)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <EmptyState
                variant="plain"
                icon={Search}
                title={
                  data.value.hasSearchData
                    ? t("dashboard.newQueries.emptyThisWeek")
                    : t("dashboard.newQueries.emptyNoData")
                }
                description={
                  data.value.hasSearchData
                    ? t("dashboard.newQueries.emptyThisWeekDescription")
                    : t("dashboard.newQueries.emptyNoDataDescription")
                }
                action={
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={
                      <Link
                        to="/p/$projectId/search-performance"
                        params={{ projectId }}
                      />
                    }
                  >
                    {t("dashboard.newQueries.viewFullGsc")}
                  </Button>
                }
              />
            )}
          </CardShell>
        )
      }
    </QueryState>
  );
}
