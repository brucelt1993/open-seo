import { tSync } from "@/client/i18n";
import type { CsvValue } from "@/client/lib/csv";
import type {
  BacklinksSearchState,
  BacklinksTabRows,
} from "./backlinksPageTypes";
import type { DomainRatings } from "./useAhrefsDomainRatings";

/**
 * Builds the export table for the active tab. When `domainRatings` is loaded
 * (the user clicked "Ahrefs DR"), an Ahrefs DR column is included for the
 * Backlinks and Referring Domains tabs, matching the on-screen table.
 */
export function buildBacklinksTabExport(args: {
  tab: BacklinksSearchState["tab"];
  rows: BacklinksTabRows;
  domainRatings?: DomainRatings | null;
  t?: typeof tSync;
}): { headers: string[]; rows: CsvValue[][] } {
  const { tab, rows, domainRatings, t = tSync } = args;
  const ratingFor = (domain: string | null | undefined): CsvValue => {
    if (!domainRatings || !domain) return null;
    return domainRatings[domain.replace(/^www\./, "")] ?? null;
  };

  if (tab === "backlinks") {
    return {
      headers: [
        t("backlinks.export.domain"),
        t("backlinks.export.sourceUrl"),
        t("backlinks.export.targetUrl"),
        t("backlinks.export.anchor"),
        t("backlinks.export.type"),
        t("backlinks.export.dofollow"),
        t("backlinks.export.relAttributes"),
        t("backlinks.export.domainRank"),
        ...(domainRatings ? [t("backlinks.actions.ahrefsDr")] : []),
        t("backlinks.export.sourcePageRank"),
        t("backlinks.export.targetRank"),
        t("backlinks.export.spamScore"),
        t("backlinks.export.firstSeen"),
        t("backlinks.export.lastSeen"),
        t("backlinks.export.lost"),
        t("backlinks.export.broken"),
        t("backlinks.export.linksCount"),
      ],
      rows: rows.backlinks.map((row) => [
        row.domainFrom,
        row.urlFrom,
        row.urlTo,
        row.anchor,
        row.itemType,
        row.isDofollow,
        row.relAttributes.join(", "),
        row.domainFromRank,
        ...(domainRatings ? [ratingFor(row.domainFrom)] : []),
        row.pageFromRank,
        row.rank,
        row.spamScore,
        row.firstSeen,
        row.lastSeen,
        row.isLost,
        row.isBroken,
        row.linksCount,
      ]),
    };
  }

  if (tab === "domains") {
    return {
      headers: [
        t("backlinks.export.domain"),
        t("backlinks.export.backlinks"),
        t("backlinks.export.referringPages"),
        t("backlinks.export.rank"),
        ...(domainRatings ? [t("backlinks.actions.ahrefsDr")] : []),
        t("backlinks.export.spamScore"),
        t("backlinks.export.firstSeen"),
        t("backlinks.export.brokenBacklinks"),
        t("backlinks.export.brokenPages"),
      ],
      rows: rows.referringDomains.map((row) => [
        row.domain,
        row.backlinks,
        row.referringPages,
        row.rank,
        ...(domainRatings ? [ratingFor(row.domain)] : []),
        row.spamScore,
        row.firstSeen,
        row.brokenBacklinks,
        row.brokenPages,
      ]),
    };
  }

  return {
    headers: [
      t("backlinks.export.page"),
      t("backlinks.export.backlinks"),
      t("backlinks.export.referringDomains"),
      t("backlinks.export.rank"),
      t("backlinks.export.brokenBacklinks"),
    ],
    rows: rows.topPages.map((row) => [
      row.page,
      row.backlinks,
      row.referringDomains,
      row.rank,
      row.brokenBacklinks,
    ]),
  };
}

export function buildBacklinksTabFilename(
  tab: BacklinksSearchState["tab"],
  target: string,
) {
  const tabPrefix =
    tab === "backlinks"
      ? "backlinks"
      : tab === "domains"
        ? "referring-domains"
        : "top-pages";
  const normalizedTarget = target
    .toLowerCase()
    .trim()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return `backlinks-${tabPrefix}${normalizedTarget ? `-${normalizedTarget}` : ""}`;
}
