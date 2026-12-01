import { useState } from "react";
import { ExternalLink, MessageSquare } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { Checkbox } from "@/client/components/ui/checkbox";
import { Input } from "@/client/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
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
import { LOCATIONS } from "@/shared/keyword-locations";
import type { SerpData } from "@/shared/mcp-contracts";
import type { WidgetHost } from "./host";

export function SerpWidget({
  host,
  data,
}: {
  host: WidgetHost;
  data: SerpData;
}) {
  const { t, formatNumber } = useI18n();
  const [query, setQuery] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState("");
  const queries = data.results.map((item, index) => ({
    value: index,
    label: item.ok
      ? t("widgets.serp.queryOption", {
          keyword: item.keyword,
          index: index + 1,
        })
      : t("widgets.serp.queryOptionFailed", {
          keyword: item.keyword,
          index: index + 1,
        }),
  }));
  const result = data.results[query];
  if (!result) return <p>{t("widgets.serp.noQueries")}</p>;
  const items = result.ok
    ? result.items.map((item, index) => ({ ...item, index }))
    : [];
  const shown = items.filter((item) =>
    [item.title, item.url, item.description, item.type].some((value) =>
      value?.toLowerCase().includes(filter.toLowerCase()),
    ),
  );
  const deviceLabel = result.ok
    ? result.device === "mobile"
      ? t("widgets.serp.device.mobile")
      : result.device == null || result.device === "desktop"
        ? t("widgets.serp.device.desktop")
        : result.device
    : undefined;

  return (
    <section className="space-y-3">
      <div>
        <h1 className="text-2xl font-semibold">{t("widgets.serp.title")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("widgets.serp.subtitle")}
        </p>
      </div>
      {data.results.length > 1 && (
        <div className="space-y-1 text-sm">
          <span>{t("widgets.serp.searchQueryLabel")}</span>
          <Select
            items={queries}
            value={query}
            onValueChange={(value) => {
              if (value == null) return;
              setQuery(value);
              setSelected(new Set());
              setFilter("");
            }}
          >
            <SelectTrigger
              aria-label={t("widgets.serp.searchQueryLabel")}
              className="w-full bg-card pr-3"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {queries.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {!result.ok ? (
        <div
          role="alert"
          className="space-y-2 rounded-xl border border-border bg-card p-4"
        >
          <h2 className="font-medium">
            {t("widgets.serp.retrieveErrorTitle", { keyword: result.keyword })}
          </h2>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {result.error}
          </p>
          <p className="text-xs text-muted-foreground">
            {t("widgets.serp.retrieveErrorHint")}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="space-y-2 border-b border-border p-4">
              <h2 className="break-words font-medium">{result.keyword}</h2>
              <p className="text-xs text-muted-foreground">
                {[
                  result.locationName,
                  result.locationCode
                    ? LOCATIONS[result.locationCode]
                    : t("widgets.serp.defaultMarket"),
                  result.languageCode,
                  deviceLabel,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <Input
                aria-label={t("widgets.serp.filterAriaLabel")}
                className="h-8"
                placeholder={t("widgets.serp.filterPlaceholder")}
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              />
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8" />
                  <TableHead className="w-20 text-center">
                    {t("widgets.serp.table.organicRank")}
                  </TableHead>
                  <TableHead>{t("widgets.serp.table.page")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shown.map((item) => {
                  const url = safeHttpUrl(item.url);
                  return (
                    <TableRow
                      key={item.index}
                      data-state={
                        selected.has(item.index) ? "selected" : undefined
                      }
                    >
                      <TableCell>
                        <Checkbox
                          checked={selected.has(item.index)}
                          aria-label={t("widgets.table.selectItem", {
                            item:
                              item.title ??
                              item.type ??
                              t("widgets.serp.table.defaultResultItem"),
                          })}
                          onCheckedChange={(checked) =>
                            setSelected((current) => {
                              const next = new Set(current);
                              if (checked) next.add(item.index);
                              else next.delete(item.index);
                              return next;
                            })
                          }
                        />
                      </TableCell>
                      <TableCell className="text-center align-middle text-sm tabular-nums text-muted-foreground">
                        {item.rank ?? "—"}
                      </TableCell>
                      <TableCell className="min-w-40 space-y-1 whitespace-normal break-words">
                        {item.type !== "organic" && (
                          <Badge variant="secondary">
                            {item.type?.replaceAll("_", " ") ??
                              t("widgets.serp.featureFallback")}
                          </Badge>
                        )}
                        {url ? (
                          <button
                            className="flex max-w-full items-start gap-1 text-left font-medium text-primary hover:underline"
                            disabled={host.busy}
                            onClick={() => host.open(url)}
                          >
                            <span className="break-words">
                              {item.title ?? item.url}
                            </span>
                            <ExternalLink className="mt-1 size-3 shrink-0" />
                          </button>
                        ) : item.title ? (
                          <p className="font-medium">{item.title}</p>
                        ) : null}
                        {item.domain && (
                          <p className="break-all text-xs text-muted-foreground">
                            {item.domain}
                          </p>
                        )}
                        {item.description && (
                          <p className="text-sm text-muted-foreground">
                            {item.description}
                          </p>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            {!shown.length && (
              <p className="p-5 text-sm text-muted-foreground">
                {items.length
                  ? t("widgets.serp.noMatchingResults")
                  : t("widgets.serp.emptyResults")}
              </p>
            )}
          </div>
          {selected.size > 0 && host.conversation && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-auto text-sm">
                {t("widgets.selectedCount", {
                  count: formatNumber(selected.size),
                })}
              </span>
              <Button variant="ghost" onClick={() => setSelected(new Set())}>
                {t("widgets.clear")}
              </Button>
              <Button
                disabled={host.busy}
                onClick={() =>
                  host.conversation?.ask(t("widgets.serp.askPrompt"), {
                    projectId: host.snapshot?.context.arguments.projectId,
                    keyword: result.keyword,
                    request: host.snapshot?.context.arguments,
                    rows: items.filter((item) => selected.has(item.index)),
                  })
                }
              >
                <MessageSquare />
                {host.conversation?.clientName
                  ? t("widgets.serp.compareWithClient", {
                      clientName: host.conversation.clientName,
                    })
                  : t("widgets.serp.compare")}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
