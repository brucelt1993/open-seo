import { useState } from "react";
import { sort } from "remeda";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { aiBrandLabel, type AiBrandSummary } from "@/shared/ai-visibility";
import { useI18n } from "@/client/i18n";
import { DomainFavicon } from "./DomainFavicon";
import { aiRate } from "./shared";

// Your brand plus the top three competitors.
const VISIBLE_BRANDS = 4;

export function PromptSummary({ summaries }: { summaries: AiBrandSummary[] }) {
  const { t, locale, formatNumber } = useI18n();
  const [expanded, setExpanded] = useState(false);
  // Most-mentioned competitors first, so the collapsed table shows the ones that matter.
  const ranked = sort(
    summaries,
    (a, b) =>
      Number(b.own) - Number(a.own) ||
      b.mentions - a.mentions ||
      b.citations - a.citations,
  );
  const visible = expanded ? ranked : ranked.slice(0, VISIBLE_BRANDS);
  const hiddenCount = ranked.length - visible.length;
  return (
    <div className="overflow-hidden rounded-lg border bg-card border-border">
      <h2 className="border-b px-4 py-2 text-sm font-medium border-border">
        {t("aiVisibility.summary.title")}
      </h2>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("aiVisibility.summary.columns.brand")}</TableHead>
            <TableHead>{t("aiVisibility.summary.columns.mentioned")}</TableHead>
            <TableHead>{t("aiVisibility.summary.columns.cited")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visible.map((brand) => (
            <TableRow key={brand.domain}>
              <TableCell>
                <span className="flex items-center gap-2">
                  <DomainFavicon domain={brand.domain} />
                  {aiBrandLabel(brand)}
                  {brand.own && (
                    <Badge variant="secondary" size="sm">
                      {t("aiVisibility.youBadge")}
                    </Badge>
                  )}
                </span>
              </TableCell>
              <TableCell
                className="tabular-nums"
                title={t("aiVisibility.summary.answersTooltip", {
                  count: formatNumber(brand.mentions),
                  total: formatNumber(brand.answers),
                })}
              >
                {aiRate(brand.mentions, brand.answers, locale)}
                {brand.answers > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {t("aiVisibility.cells.fractionCount", {
                      count: formatNumber(brand.mentions),
                      total: formatNumber(brand.answers),
                    })}
                  </p>
                )}
              </TableCell>
              <TableCell
                className="tabular-nums"
                title={t("aiVisibility.summary.answersTooltip", {
                  count: formatNumber(brand.citations),
                  total: formatNumber(brand.answers),
                })}
              >
                {aiRate(brand.citations, brand.answers, locale)}
                {brand.answers > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {t("aiVisibility.cells.fractionCount", {
                      count: formatNumber(brand.citations),
                      total: formatNumber(brand.answers),
                    })}
                  </p>
                )}
              </TableCell>
            </TableRow>
          ))}
          {!summaries.length && (
            <TableRow>
              <TableCell colSpan={3} className="py-4 text-muted-foreground">
                {t("aiVisibility.summary.empty")}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {hiddenCount > 0 && (
        <div className="border-t px-4 py-2 border-border">
          <Button
            variant="link"
            size="xs"
            className="h-auto px-0 text-muted-foreground hover:text-foreground"
            onClick={() => setExpanded(true)}
          >
            {t("aiVisibility.summary.showMore", {
              count: formatNumber(hiddenCount),
            })}
          </Button>
        </div>
      )}
    </div>
  );
}
