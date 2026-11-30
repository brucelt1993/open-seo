import { useMemo, type ComponentProps } from "react";
import type {
  ColumnDef,
  OnChangeFn,
  RowSelectionState,
} from "@tanstack/react-table";
import { ChevronDown, ChevronRight } from "lucide-react";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import {
  DataTable,
  type DataTableFrameProps,
  makeSelectionColumn,
  useDataTable,
  useSelectionAnchor,
} from "@/client/components/table/DataTable";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import type { AiResearchedPrompt } from "@/shared/ai-visibility";
import { pluralKey, useI18n, type tSync } from "@/client/i18n";
import { DomainFavicon } from "./DomainFavicon";

function buildPromptColumns(
  t: typeof tSync,
  formatNumber: (value: number) => string,
): ColumnDef<AiResearchedPrompt>[] {
  return [
    {
      id: "prompt",
      header: t("aiVisibilitySetup.research.table.columns.prompt"),
      cell: ({ row: { original: prompt } }) => (
        <>
          <span>{prompt.text}</span>
          {prompt.tracked && (
            <Badge variant="secondary" className="ml-2">
              {t("aiVisibilitySetup.research.table.trackedBadge")}
            </Badge>
          )}
          {prompt.variants.length > 0 && (
            <p
              className="text-xs text-muted-foreground"
              title={prompt.variants.join("\n")}
            >
              {t(
                pluralKey(
                  prompt.variants.length,
                  "aiVisibilitySetup.research.table.similarMergedOne",
                  "aiVisibilitySetup.research.table.similarMergedOther",
                ),
                { count: formatNumber(prompt.variants.length) },
              )}
            </p>
          )}
        </>
      ),
    },
    {
      id: "sources",
      header: t("aiVisibilitySetup.research.table.columns.sources"),
      meta: { headerClassName: "w-40" },
      cell: ({ row: { original: prompt } }) => (
        <>
          <span className="text-sm">
            {prompt.sources.length
              ? t(
                  pluralKey(
                    prompt.sources.length,
                    "aiVisibilitySetup.research.table.sourceCountOne",
                    "aiVisibilitySetup.research.table.sourceCountOther",
                  ),
                  { count: formatNumber(prompt.sources.length) },
                )
              : t("aiVisibilitySetup.research.table.noSources")}
          </span>
          {prompt.ownDomainCited && (
            <Badge variant="success" size="sm" className="ml-2">
              {t("aiVisibility.youBadge")}
            </Badge>
          )}
        </>
      ),
    },
    {
      id: "expand",
      header: () => (
        <span className="sr-only">
          {t("aiVisibilitySetup.research.table.detailsAriaLabel")}
        </span>
      ),
      meta: { headerClassName: "w-10" },
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-expanded={row.getIsExpanded()}
          aria-label={t(
            "aiVisibilitySetup.research.table.expandSourcesAriaLabel",
            { prompt: row.original.text },
          )}
          onClick={() => row.toggleExpanded()}
        >
          {row.getIsExpanded() ? <ChevronDown /> : <ChevronRight />}
        </Button>
      ),
    },
  ];
}

/** Tracked prompts can't be selected; a selection only adds new prompts. */
export function PromptResearchTable({
  prompts,
  rowSelection,
  onRowSelectionChange,
  empty,
  ...frame
}: DataTableFrameProps & {
  prompts: AiResearchedPrompt[];
  rowSelection: RowSelectionState;
  onRowSelectionChange: OnChangeFn<RowSelectionState>;
  empty: ComponentProps<typeof DataTable>["empty"];
}) {
  const { t, formatNumber } = useI18n();
  const selectAnchorRef = useSelectionAnchor();
  const columns = useMemo(
    () => [
      makeSelectionColumn<AiResearchedPrompt>(selectAnchorRef, (row) =>
        t("aiVisibilitySetup.research.table.selectPromptAriaLabel", {
          prompt: row.original.text,
        }),
      ),
      ...buildPromptColumns(t, formatNumber),
    ],
    [formatNumber, selectAnchorRef, t],
  );
  const table = useDataTable({
    data: prompts,
    columns,
    state: { rowSelection },
    onRowSelectionChange,
    getRowId: (prompt) => prompt.text,
    enableRowSelection: (row) => !row.original.tracked,
  });
  return (
    <DataTable
      {...frame}
      table={table}
      empty={empty}
      renderExpandedRow={(row) => <PromptSources prompt={row.original} />}
    />
  );
}

function PromptSources({ prompt }: { prompt: AiResearchedPrompt }) {
  const { t } = useI18n();
  return (
    <div className="space-y-2 py-1 pl-10">
      <Badge variant={prompt.brandMentioned ? "success" : "outline"}>
        {prompt.brandMentioned
          ? t("aiVisibilitySetup.research.table.brandMentioned")
          : t("aiVisibilitySetup.research.table.brandNotMentioned")}
      </Badge>
      {prompt.sources.length ? (
        <ul className="space-y-1.5">
          {prompt.sources.map((source) => (
            <li key={source.url} className="flex items-center gap-2 text-sm">
              <DomainFavicon domain={source.domain} />
              <span className="w-40 shrink-0 truncate text-muted-foreground">
                {source.domain}
              </span>
              <SafeExternalLink
                url={source.url}
                label={source.title ?? source.url}
                className="inline-flex min-w-0 items-center gap-1 hover:underline"
              />
              {source.own && (
                <Badge variant="success" size="sm">
                  {t("aiVisibility.youBadge")}
                </Badge>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t("aiVisibilitySetup.research.table.answeredFromMemory")}
        </p>
      )}
    </div>
  );
}
