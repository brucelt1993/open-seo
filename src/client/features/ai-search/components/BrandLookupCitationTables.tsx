import { createColumnHelper } from "@tanstack/react-table";
import { Link } from "@tanstack/react-router";
import { ExternalLink, Sparkles } from "lucide-react";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { HelpLabel } from "@/client/components/HelpLabel";
import { ExpandableList } from "@/client/components/ExpandableList";
import { Badge } from "@/client/components/ui/badge";
import { buttonVariants } from "@/client/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { numericNullsLast } from "@/client/components/table/nullSafeSort";
import {
  formatCount,
  PLATFORM_DOT_CLASS,
  PLATFORM_SHORT_LABEL,
} from "@/client/features/ai-search/platformLabels";
import { formatUrlForDisplay } from "@/client/components/table/url";
import { tSync, type AppLocale } from "@/client/i18n";
import type { BrandLookupResult } from "@/types/schemas/ai-search";

type TopPageRow = BrandLookupResult["topPages"][number];
type TopQueryRow = BrandLookupResult["topQueries"][number];
type PlatformKey = TopPageRow["platform"];

/** Uppercase column header with a hover/focus popover explaining the column. */
function HeaderWithHelp({
  label,
  helpText,
}: {
  label: string;
  helpText: string;
}) {
  return (
    <span className="tracking-wider uppercase">
      <HelpLabel label={label} helpText={helpText} />
    </span>
  );
}

function PlatformCell({ platform }: { platform: PlatformKey }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span
        className={`size-1.5 rounded-full ${PLATFORM_DOT_CLASS[platform]}`}
      />
      {PLATFORM_SHORT_LABEL[platform]}
    </span>
  );
}

function urlPath(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    const path = `${url.pathname}${url.search}`;
    return path === "/" ? "" : path;
  } catch {
    return "";
  }
}

function normalizeDomain(value: string): string {
  return value.replace(/^www\./i, "").toLowerCase();
}

/**
 * The lookup targets a domain with include_subdomains, so the target's own
 * pages can surface under any subdomain (docs.acme.com for acme.com) — those
 * must get the "You" badge too.
 */
function isTargetDomain(domain: string, targetDomain: string): boolean {
  const candidate = normalizeDomain(domain);
  const target = normalizeDomain(targetDomain);
  return candidate === target || candidate.endsWith(`.${target}`);
}

/** Domain-led cited page: bold domain + truncated path, links out. */
function PageUrlCell({
  row,
  targetDomain,
  youLabel,
}: {
  row: TopPageRow;
  targetDomain: string | null;
  youLabel: string;
}) {
  const path = urlPath(row.url);
  const isOwn =
    targetDomain != null &&
    row.domain != null &&
    isTargetDomain(row.domain, targetDomain);

  return (
    <a
      href={row.url}
      target="_blank"
      rel="noreferrer"
      className="group block max-w-xl"
    >
      <span className="inline-flex items-center gap-1.5">
        <span className="font-medium text-foreground group-hover:underline">
          {row.domain ?? formatUrlForDisplay(row.url)}
        </span>
        {isOwn ? <Badge size="sm">{youLabel}</Badge> : null}
        <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
      </span>
      {path ? (
        <span className="block truncate text-xs text-muted-foreground">
          {path}
        </span>
      ) : null}
    </a>
  );
}

/**
 * The prompts (keywords) whose answers cited this page. Shows the top 3 inline;
 * if there are more, a "+N more" toggle reveals the rest. Each prompt links into
 * Prompt Explorer prefilled with it.
 */
function KeywordsCell({
  keywords,
  projectId,
  brand,
  t,
  locale,
}: {
  keywords: TopPageRow["keywords"];
  projectId: string;
  brand: string;
  t: typeof tSync;
  locale: AppLocale;
}) {
  if (keywords.length === 0) {
    return <span className="text-muted-foreground">—</span>;
  }

  return (
    <ExpandableList
      items={keywords}
      className="space-y-0.5"
      renderItem={(keyword) => (
        <li key={keyword.question}>
          <Link
            to="/p/$projectId/prompt-explorer"
            params={{ projectId }}
            search={{ q: keyword.question, hb: brand || undefined }}
            className="group/kw inline-flex items-baseline gap-2 text-xs"
            title={t("aiSearch.brandLookup.table.runPromptTooltip")}
          >
            <span className="text-foreground/80 group-hover/kw:underline">
              {keyword.question}
            </span>
            <span
              className="shrink-0 text-muted-foreground tabular-nums"
              title={t("aiSearch.brandLookup.table.promptVolumeTooltip")}
            >
              {t("aiSearch.brandLookup.table.volumeShort", {
                count: formatCount(keyword.aiSearchVolume, locale),
              })}
            </span>
          </Link>
        </li>
      )}
    />
  );
}

const TEXT_CELL = "min-w-80 max-w-2xl align-top";
const NUMBER_CELL = "whitespace-nowrap text-right align-top";

const pagesHelper = createColumnHelper<TopPageRow>();
const queriesHelper = createColumnHelper<TopQueryRow>();

export function buildTopPagesColumns({
  showPlatform,
  targetDomain,
  projectId,
  brand,
  t = tSync,
  locale,
}: {
  showPlatform: boolean;
  targetDomain: string | null;
  projectId: string;
  brand: string;
  t?: typeof tSync;
  locale?: AppLocale;
}) {
  return [
    pagesHelper.accessor("url", {
      id: "url",
      meta: { cellClassName: TEXT_CELL },
      header: () => (
        <HeaderWithHelp
          label={t("aiSearch.brandLookup.table.columns.source")}
          helpText={t("aiSearch.brandLookup.table.columns.sourceHelp")}
        />
      ),
      enableSorting: false,
      cell: ({ row }) => (
        <PageUrlCell
          row={row.original}
          targetDomain={targetDomain}
          youLabel={t("aiSearch.brandLookup.youBadge")}
        />
      ),
    }),
    ...(showPlatform
      ? [
          pagesHelper.accessor("platform", {
            id: "platform",
            meta: { cellClassName: "whitespace-nowrap align-top" },
            header: () => (
              <HeaderWithHelp
                label={t("aiSearch.brandLookup.stats.platform")}
                helpText={t("aiSearch.brandLookup.table.platformHelp")}
              />
            ),
            enableSorting: false,
            cell: ({ getValue }) => <PlatformCell platform={getValue()} />,
          }),
        ]
      : []),
    pagesHelper.display({
      id: "keywords",
      meta: { cellClassName: "max-w-lg align-top" },
      header: () => (
        <HeaderWithHelp
          label={t("aiSearch.brandLookup.table.columns.citedFor")}
          helpText={t("aiSearch.brandLookup.table.columns.citedForHelp")}
        />
      ),
      cell: ({ row }) => (
        <KeywordsCell
          keywords={row.original.keywords}
          projectId={projectId}
          brand={brand}
          t={t}
          locale={locale ?? "en"}
        />
      ),
    }),
    pagesHelper.accessor("capturedVolume", {
      id: "capturedVolume",
      meta: { cellClassName: NUMBER_CELL },
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("aiSearch.brandLookup.table.columns.sourceVol")}
          helpText={t("aiSearch.brandLookup.table.columns.sourceVolHelp")}
          align="right"
        />
      ),
      cell: ({ getValue }) => (
        <span className="tabular-nums">{formatCount(getValue(), locale)}</span>
      ),
      sortingFn: numericNullsLast,
      sortDescFirst: true,
    }),
  ];
}

export function buildTopQueriesColumns({
  showPlatform,
  projectId,
  brand,
  t = tSync,
  locale,
}: {
  showPlatform: boolean;
  projectId: string;
  brand: string;
  t?: typeof tSync;
  locale?: AppLocale;
}) {
  return [
    queriesHelper.accessor("question", {
      id: "question",
      meta: { cellClassName: TEXT_CELL },
      header: () => (
        <HeaderWithHelp
          label={t("aiSearch.brandLookup.table.columns.query")}
          helpText={t("aiSearch.brandLookup.table.columns.queryHelp")}
        />
      ),
      enableSorting: false,
      cell: ({ row }) => (
        <>
          <p className="break-words font-medium">{row.original.question}</p>
          {row.original.brandsMentioned.length > 0 ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t("aiSearch.brandLookup.table.brandsPrefix", {
                brands: row.original.brandsMentioned.slice(0, 5).join(", "),
              })}
            </p>
          ) : null}
        </>
      ),
    }),
    ...(showPlatform
      ? [
          queriesHelper.accessor("platform", {
            id: "platform",
            meta: { cellClassName: "whitespace-nowrap align-top" },
            header: () => (
              <HeaderWithHelp
                label={t("aiSearch.brandLookup.stats.platform")}
                helpText={t("aiSearch.brandLookup.table.platformHelp")}
              />
            ),
            enableSorting: false,
            cell: ({ getValue }) => <PlatformCell platform={getValue()} />,
          }),
        ]
      : []),
    queriesHelper.accessor("aiSearchVolume", {
      id: "aiSearchVolume",
      meta: { cellClassName: NUMBER_CELL },
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label={t("aiSearch.brandLookup.table.columns.aiSearchVol")}
          helpText={t("aiSearch.brandLookup.table.columns.aiSearchVolHelp")}
          align="right"
        />
      ),
      cell: ({ getValue }) => (
        <span className="tabular-nums">{formatCount(getValue(), locale)}</span>
      ),
      sortingFn: numericNullsLast,
      sortDescFirst: true,
    }),
    queriesHelper.display({
      id: "action",
      header: () => (
        <span className="sr-only">
          {t("aiSearch.brandLookup.table.actionsAriaLabel")}
        </span>
      ),
      meta: { cellClassName: "w-px whitespace-nowrap text-right align-top" },
      cell: ({ row }) => (
        <Tooltip>
          <TooltipTrigger
            delay={150}
            render={
              <Link
                to="/p/$projectId/prompt-explorer"
                params={{ projectId }}
                search={{ q: row.original.question, hb: brand || undefined }}
                className={buttonVariants({
                  variant: "ghost",
                  size: "icon-xs",
                  className: "text-muted-foreground",
                })}
                aria-label={t("aiSearch.brandLookup.table.runPromptTooltip")}
              />
            }
          >
            <Sparkles />
          </TooltipTrigger>
          <TooltipContent side="left">
            {t("aiSearch.brandLookup.table.runPromptTooltip")}
          </TooltipContent>
        </Tooltip>
      ),
    }),
  ];
}
