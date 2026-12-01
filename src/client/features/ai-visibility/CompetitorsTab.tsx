import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { getAiVisibilityResults } from "@/serverFunctions/ai-visibility";
import {
  aiBrandLabel,
  type AiEngine,
  type AiTrackerState,
} from "@/shared/ai-visibility";
import { SkeletonTableRows } from "@/client/components/SkeletonPresets";
import { DataTableToolbar } from "@/client/components/table/DataTableToolbar";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { EngineFilter } from "./EngineFilter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { DomainFavicon } from "./DomainFavicon";
import { SuggestedCompetitors } from "./SuggestedCompetitors";
import { RichText, useI18n, type tSync } from "@/client/i18n";
import { AiQueryError, aiVisibilityKey } from "./shared";

export function CompetitorsTab({
  projectId,
  state,
  runId,
  collecting,
}: {
  projectId: string;
  state: AiTrackerState;
  runId: string | undefined;
  collecting: boolean;
}) {
  const { t, formatNumber } = useI18n();
  const [selectedEngines, setSelectedEngines] = useState<AiEngine[] | null>(
    null,
  );
  const engines = selectedEngines ?? state.engines;
  const query = useQuery({
    queryKey: [
      ...aiVisibilityKey(projectId),
      "results",
      "competitors",
      runId,
      engines,
    ],
    queryFn: () =>
      getAiVisibilityResults({
        data: { projectId, runId, engines, limit: 1 },
      }),
    enabled: Boolean(runId),
  });
  const rows = runId
    ? (query.data?.summaries ?? []).map((summary) => ({ ...summary, summary }))
    : state.brands
        .filter((brand) => !brand.own)
        .map((brand) => ({ ...brand, summary: null }));
  return (
    <>
      <DataTableToolbar
        actions={
          <Button
            size="sm"
            variant="outline"
            nativeButton={false}
            render={<Link to="/p/$projectId/context" params={{ projectId }} />}
          >
            {t("aiVisibility.competitors.manageButton")}
          </Button>
        }
      >
        {runId && state.engines.length > 1 && (
          <EngineFilter
            label={t("aiVisibility.competitors.filterEngineAriaLabel")}
            engines={state.engines}
            value={engines}
            onChange={setSelectedEngines}
          />
        )}
      </DataTableToolbar>
      {runId && query.isPending ? (
        <SkeletonTableRows rows={4} columns={4} className="p-4" />
      ) : query.isError ? (
        <AiQueryError error={query.error} />
      ) : runId && !rows.length ? (
        <p className="p-10 text-center text-sm text-muted-foreground">
          {collecting
            ? t("aiVisibility.competitors.collectingEmpty")
            : t("aiVisibility.competitors.filteredEmpty")}
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                {t("aiVisibility.competitors.columns.brand")}
              </TableHead>
              <TableHead>
                {t("aiVisibility.competitors.columns.mentionedIn")}
              </TableHead>
              <TableHead>
                {t("aiVisibility.competitors.columns.citedIn")}
              </TableHead>
              <TableHead>
                {t("aiVisibility.competitors.columns.avgPosition")}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ name, domain, own, summary }) => (
              <TableRow key={domain}>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <DomainFavicon domain={domain} />
                    {aiBrandLabel({ name, domain, own })}
                    {own && (
                      <Badge variant="secondary" className="ml-2">
                        {t("aiVisibility.youBadge")}
                      </Badge>
                    )}
                  </span>
                </TableCell>
                <TableCell>
                  {summary
                    ? share(summary.mentions, summary.answers, t, formatNumber)
                    : "—"}
                </TableCell>
                <TableCell>
                  {summary
                    ? share(summary.citations, summary.answers, t, formatNumber)
                    : "—"}
                </TableCell>
                <TableCell>
                  {summary?.positionCount
                    ? formatNumber(
                        summary.positionTotal / summary.positionCount,
                        { minimumFractionDigits: 1, maximumFractionDigits: 1 },
                      )
                    : "—"}
                </TableCell>
              </TableRow>
            ))}
            {!rows.length && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-8 text-center text-muted-foreground"
                >
                  {t("aiVisibility.competitors.emptySaved")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      )}
      {!runId && (
        <p className="border-t border-border p-4 text-sm text-muted-foreground">
          <RichText
            id="aiVisibility.competitors.noRunHint"
            components={{
              link: (children) => (
                <Link
                  to="/p/$projectId/ai-visibility"
                  params={{ projectId }}
                  className="text-foreground underline underline-offset-4"
                >
                  {children}
                </Link>
              ),
            }}
          />
        </p>
      )}
      {runId && (
        <SuggestedCompetitors
          projectId={projectId}
          state={state}
          runId={runId}
        />
      )}
    </>
  );
}

function share(
  count: number,
  total: number,
  t: typeof tSync,
  formatNumber: (value: number) => string,
) {
  return total
    ? t("aiVisibility.competitors.shareValue", {
        count: formatNumber(count),
        total: formatNumber(total),
        rate: formatNumber(Math.round((count / total) * 100)),
      })
    : t("aiVisibility.competitors.noAnswers");
}
