import { useState } from "react";
import { z } from "zod";
import { SearchConsoleConnection } from "./SearchConsoleConnection";
import { SearchConsoleTable } from "./SearchConsoleTable";
import { SearchConsoleDateRange } from "./SearchConsoleDateRange";
import { ArrowLeft, MessageSquare, Save } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/client/components/ui/tabs";
import { useI18n } from "@/client/i18n/core";
import {
  WidgetTool,
  type SearchConsoleData,
  type WidgetSnapshot,
} from "@/shared/mcp-contracts";
import type { WidgetHost } from "./host";

enum View {
  Striking = "striking",
  Queries = "queries",
  Pages = "pages",
}

function viewRequest(
  view: View,
  input: Record<string, unknown>,
  filters: unknown,
) {
  const {
    minPosition: _min,
    maxPosition: _max,
    minImpressions: _impressions,
    filters: _filters,
    ...base
  } = input;
  return {
    ...base,
    ...(filters === undefined ? {} : { filters }),
    dimensions:
      view === View.Pages
        ? ["page"]
        : view === View.Striking
          ? ["query", "page"]
          : ["query"],
    startRow: 0,
    ...(view === View.Striking
      ? { minPosition: 5, maxPosition: 20, minImpressions: 50 }
      : {}),
  };
}

export function SearchConsoleWidget({
  host,
  data,
}: {
  host: WidgetHost;
  data: SearchConsoleData;
}) {
  const { t, formatNumber } = useI18n();
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [confirmSave, setConfirmSave] = useState(false);
  const [saved, setSaved] = useState(false);
  const [pageHistory, setPageHistory] = useState<WidgetSnapshot[]>([]);
  const [previous, setPrevious] = useState<{
    snapshot: WidgetSnapshot;
    pageHistory: WidgetSnapshot[];
  }>();
  const snapshot = host.snapshot!;
  const input = snapshot.context.arguments;
  const busy = host.busy;
  const conversation = host.conversation;
  const dimensions = data.dimensions ?? [];
  const queryIndex = dimensions.indexOf("query");
  const view =
    input.minPosition !== undefined
      ? View.Striking
      : dimensions[0] === "page"
        ? View.Pages
        : View.Queries;
  const rows = (data.rows ?? []).map((row, index) => ({ ...row, index }));
  const matching = rows.filter((row) =>
    (row.keys ?? []).join(" ").toLowerCase().includes(filter.toLowerCase()),
  );
  const selection = rows.filter((row) => selected.has(row.index));
  const keywords = [
    ...new Set(
      selection.flatMap((row) =>
        row.keys?.[queryIndex] ? [row.keys[queryIndex]] : [],
      ),
    ),
  ];
  const clearTableState = () => {
    setSelected(new Set());
    setConfirmSave(false);
    setSaved(false);
    setFilter("");
  };
  const request = (args: Record<string, unknown>, onSuccess?: () => void) => {
    host.call({ tool: WidgetTool.SearchConsole, arguments: args }, () => {
      clearTableState();
      onSuccess?.();
    });
  };

  if (!data.ok) return <SearchConsoleConnection host={host} data={data} />;

  const changeView = (value: string) => {
    request(
      viewRequest(
        z.enum(View).parse(value),
        input,
        // Leaving a drilled page also drops its page filter.
        previous ? previous.snapshot.context.arguments.filters : input.filters,
      ),
      () => {
        setPrevious(undefined);
        setPageHistory([]);
      },
    );
  };
  const drill = (page: string) => {
    const filters = z.array(z.unknown()).parse(input.filters ?? []);
    const {
      minPosition: _min,
      maxPosition: _max,
      minImpressions: _impressions,
      ...base
    } = input;
    request(
      {
        ...base,
        dimensions: ["query"],
        startRow: 0,
        filters: [
          ...filters,
          { dimension: "page", operator: "equals", expression: page },
        ],
      },
      () => {
        setPrevious({ snapshot, pageHistory });
        setPageHistory([]);
      },
    );
  };
  const save = () =>
    conversation?.saveKeywords(input.projectId, keywords, () => {
      setSaved(true);
      setSelected(new Set());
      setConfirmSave(false);
    });

  return (
    <section className="space-y-3">
      <div>
        <h1 className="text-2xl font-semibold">
          {t("widgets.searchConsole.title")}
        </h1>
        <p className="break-all text-sm text-muted-foreground">
          {t("widgets.searchConsole.dateRangeSummary", {
            siteUrl: data.siteUrl ?? "",
            startDate: data.startDate ?? "",
            endDate: data.endDate ?? "",
          })}
        </p>
      </div>
      {previous && (
        <Button
          variant="ghost"
          onClick={() => {
            host.restore(previous.snapshot);
            clearTableState();
            setPageHistory(previous.pageHistory);
            setPrevious(undefined);
          }}
          disabled={busy}
        >
          <ArrowLeft />
          {t("widgets.searchConsole.backToResults")}
        </Button>
      )}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="border-b border-border px-4 pb-3 pt-2">
          <Tabs value={view} onValueChange={changeView}>
            <TabsList variant="line" className="max-w-full flex-wrap">
              <TabsTrigger value={View.Striking} disabled={busy}>
                {t("widgets.searchConsole.views.striking")}
              </TabsTrigger>
              <TabsTrigger value={View.Queries} disabled={busy}>
                {t("widgets.searchConsole.views.queries")}
              </TabsTrigger>
              <TabsTrigger value={View.Pages} disabled={busy}>
                {t("widgets.searchConsole.views.pages")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <Input
            className="h-8 w-48"
            aria-label={t("widgets.searchConsole.filterAriaLabel")}
            placeholder={t("widgets.searchConsole.filterPlaceholder")}
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
          <span className="text-xs text-muted-foreground">
            {t("widgets.searchConsole.rowsSummary", {
              shown: formatNumber(matching.length),
              total: formatNumber(rows.length),
            })}
          </span>
        </div>
        <SearchConsoleTable
          matching={matching}
          dimensions={dimensions}
          selected={selected}
          setSelected={setSelected}
          drill={drill}
          busy={busy}
          selectable={Boolean(conversation)}
        />
        {!matching.length && (
          <p className="p-5 text-sm text-muted-foreground">
            {rows.length
              ? t("widgets.searchConsole.noMatchingRows")
              : t("widgets.searchConsole.emptyScope")}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3">
          <SearchConsoleDateRange
            input={input}
            disabled={busy}
            onChange={(dateRange) => {
              const { startDate: _start, endDate: _end, ...base } = input;
              request(
                {
                  ...base,
                  dateRange,
                  startRow: 0,
                },
                () => setPageHistory([]),
              );
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={busy || !Number(input.startRow)}
              onClick={() =>
                request({ ...input, startRow: 0 }, () => setPageHistory([]))
              }
            >
              {t("widgets.searchConsole.firstPage")}
            </Button>
            <Button
              variant="outline"
              disabled={busy || pageHistory.length === 0}
              onClick={() => {
                const page = pageHistory.at(-1);
                if (!page) return;
                host.restore(page);
                clearTableState();
                setPageHistory((history) => history.slice(0, -1));
              }}
            >
              {t("widgets.pagination.previousPage")}
            </Button>
            <Button
              variant="outline"
              disabled={
                busy || !data.hasMore || data.nextStartRow === undefined
              }
              onClick={() =>
                request({ ...input, startRow: data.nextStartRow }, () =>
                  setPageHistory((history) => [...history, snapshot]),
                )
              }
            >
              {t("widgets.pagination.nextPage")}
            </Button>
          </div>
        </div>
      </div>
      {selection.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
          <span className="mr-auto text-sm">
            {t("widgets.selectedCount", {
              count: formatNumber(selection.length),
            })}
          </span>
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() => setSelected(new Set())}
          >
            {t("widgets.clear")}
          </Button>
          <Button
            variant="outline"
            disabled={busy || keywords.length > 100}
            onClick={() => setConfirmSave(true)}
          >
            <Save />
            {t("widgets.searchConsole.saveKeywords")}
          </Button>
          {keywords.length > 100 && (
            <p className="w-full text-xs text-muted-foreground">
              {t("widgets.searchConsole.maxKeywordsLimit")}
            </p>
          )}
        </div>
      )}
      {confirmSave && selection.length > 0 && (
        <div className="space-y-3 rounded-xl border border-border bg-card p-4">
          <p className="text-sm">
            {t("widgets.searchConsole.confirmSaveDescription")}
          </p>
          <div className="flex gap-2">
            <Button pending={busy} onClick={save}>
              {t("widgets.searchConsole.confirmSave", {
                count: formatNumber(keywords.length),
              })}
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => setConfirmSave(false)}
            >
              {t("widgets.cancel")}
            </Button>
          </div>
        </div>
      )}
      {saved && (
        <p role="status" className="text-sm">
          {t("widgets.searchConsole.keywordsSaved")}
        </p>
      )}
      {rows.length > 0 && conversation && (
        <Button
          disabled={busy}
          onClick={() =>
            conversation.ask(t("widgets.searchConsole.askPrompt"), {
              projectId: input.projectId,
              siteUrl: data.siteUrl,
              startDate: data.startDate,
              endDate: data.endDate,
              request: input,
              dimensions,
              rows: selection.length ? selection : matching,
            })
          }
        >
          <MessageSquare />
          {conversation.clientName
            ? t("widgets.searchConsole.askWithClient", {
                clientName: conversation.clientName,
              })
            : t("widgets.searchConsole.ask")}
        </Button>
      )}
    </section>
  );
}
