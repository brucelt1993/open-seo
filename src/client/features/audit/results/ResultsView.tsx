import { Fragment } from "react";
import { ShieldAlert } from "lucide-react";
import {
  exportIssues,
  exportPages,
  exportPerformance,
} from "@/client/features/audit/results/export";
import type { AuditResultsData } from "@/client/features/audit/results/types";
import { IssuesView } from "@/client/features/audit/results/IssuesView";
import { PagesTable } from "@/client/features/audit/results/PagesTable";
import { ShopifyCrawlWarning } from "@/client/features/audit/results/ShopifyCrawlWarning";
import { ShopifyRateLimitAlert } from "@/client/features/audit/results/ShopifyRateLimitAlert";
import { RenderingWarnings } from "@/client/features/audit/results/RenderingWarnings";
import {
  StatsStrip,
  useLighthouseSummary,
} from "@/client/features/audit/results/ResultsStatsStrip";
import { PerformanceTable } from "@/client/features/audit/results/ResultsTables";
import { BotProtectionAdvice } from "@/client/features/audit/shared";
import { ExportMenu } from "@/client/components/ExportMenu";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { DataTableTabs } from "@/client/components/table/DataTableToolbar";
import { TabsTrigger } from "@/client/components/ui/tabs";
import { pluralKey, RichText, useI18n } from "@/client/i18n";
import { AuditStatus } from "@/shared/audit-status";

type ResultsTab = "issues" | "pages" | "performance";

export function ResultsView({
  projectId,
  data,
  onTabChange,
  tab,
}: {
  projectId: string;
  data: AuditResultsData;
  tab: string;
  onTabChange: (tab: ResultsTab) => void;
}) {
  const { t, formatNumber } = useI18n();
  const { audit, lighthouse, issueGroups } = data;
  const auditRef = { projectId, auditId: audit.id };
  const crawlStopped = issueGroups.some(
    (group) => group.issueType === "crawl-rate-limited",
  );
  const hasPerformanceTab = lighthouse.length > 0;
  const activeTab =
    tab === "performance" && !hasPerformanceTab ? "issues" : tab;
  const lighthouseSummary = useLighthouseSummary(lighthouse);
  const blockedCount = data.fetchClassCounts.blocked;
  const rateLimitedCount = data.fetchClassCounts.rate_limited;

  // Shopify stores get their own notices instead of the generic advice: one
  // for pages it rate limited, and the signature setup for a crawl it only
  // blocked.
  const isShopify = audit.config.sitePlatform === "shopify";
  const shopifyRateLimited = isShopify && rateLimitedCount > 0;
  const shopifyBlocked = isShopify && !shopifyRateLimited && blockedCount > 0;
  const shopifyNotice = shopifyRateLimited || shopifyBlocked;

  const tabs = (
    <ResultsHeader
      issueCount={data.issueCount}
      pageCount={data.pageCount}
      lighthouseCount={lighthouse.length}
      hasPerformanceTab={hasPerformanceTab}
      activeTab={activeTab}
      onTabChange={onTabChange}
      onExport={(format) => {
        if (activeTab === "performance") {
          exportPerformance(lighthouse, format, t);
          return;
        }
        if (activeTab === "issues") {
          exportIssues(auditRef, format, t);
          return;
        }
        exportPages(auditRef, format, t);
      }}
    />
  );

  const excludePaths = audit.config.excludePaths ?? [];

  return (
    <>
      {excludePaths.length > 0 && (
        <p className="text-sm text-muted-foreground">
          <RichText
            id="audit.results.excludedPathsNotice"
            components={{
              paths: () =>
                excludePaths.map((path, index) => (
                  <Fragment key={path}>
                    {index > 0 && ", "}
                    <code>{path}</code>
                  </Fragment>
                )),
            }}
          />
        </p>
      )}

      {shopifyRateLimited && (
        <ShopifyRateLimitAlert
          projectId={projectId}
          audit={audit}
          rateLimitedCount={rateLimitedCount}
        />
      )}

      {shopifyBlocked && (
        <ShopifyCrawlWarning projectId={projectId} audit={audit} />
      )}

      {!shopifyNotice && blockedCount > 0 && (
        <Alert variant="warning">
          <ShieldAlert />
          <AlertTitle>
            {audit.status === AuditStatus.Refused && rateLimitedCount === 0
              ? t("audit.results.blockedRefusedTitle")
              : t(
                  pluralKey(
                    blockedCount,
                    "audit.results.blockedCountTitleOne",
                    "audit.results.blockedCountTitleOther",
                  ),
                  { count: formatNumber(blockedCount) },
                )}
          </AlertTitle>
          <AlertDescription>
            <BotProtectionAdvice
              projectId={projectId}
              rendered={audit.config.renderJavaScript === true}
            />
          </AlertDescription>
        </Alert>
      )}

      {!shopifyNotice && (rateLimitedCount > 0 || crawlStopped) && (
        <Alert variant="warning">
          <ShieldAlert />
          <AlertTitle>
            {crawlStopped
              ? t("audit.results.rateLimitedStoppedTitle")
              : t(
                  pluralKey(
                    rateLimitedCount,
                    "audit.results.rateLimitedCountTitleOne",
                    "audit.results.rateLimitedCountTitleOther",
                  ),
                  { count: formatNumber(rateLimitedCount) },
                )}
          </AlertTitle>
          <AlertDescription>
            <RichText
              id={
                crawlStopped
                  ? "audit.results.rateLimitedStoppedDescription"
                  : "audit.results.rateLimitedCountDescription"
              }
              components={{
                link: (children) => (
                  <a
                    className="underline underline-offset-4"
                    href="https://openseo.so/docs/crawler"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {children}
                  </a>
                ),
              }}
            />
          </AlertDescription>
        </Alert>
      )}

      <RenderingWarnings data={data} />

      <StatsStrip
        pagesCrawled={audit.pagesCrawled}
        issueCount={data.issueCount}
        issueGroups={issueGroups}
        totalLighthouse={lighthouse.length}
        averageResponseMs={data.averageResponseMs}
        lighthouseSummary={lighthouseSummary}
      />

      {activeTab === "issues" && (
        <IssuesView auditRef={auditRef} issueGroups={issueGroups} tabs={tabs} />
      )}
      {activeTab === "pages" && (
        <PagesTable
          auditRef={auditRef}
          canonicalHost={data.canonicalHost}
          totalCount={data.pageCount}
          tabs={tabs}
        />
      )}
      {activeTab === "performance" && (
        <PerformanceTable
          auditId={audit.id}
          projectId={projectId}
          lighthouse={lighthouse}
          tabs={tabs}
        />
      )}
    </>
  );
}

function ResultsHeader({
  issueCount,
  pageCount,
  lighthouseCount,
  hasPerformanceTab,
  activeTab,
  onTabChange,
  onExport,
}: {
  issueCount: number;
  pageCount: number;
  lighthouseCount: number;
  hasPerformanceTab: boolean;
  activeTab: string;
  onTabChange: (tab: ResultsTab) => void;
  onExport: (format: "csv" | "json" | "sheets") => void;
}) {
  const { t, formatNumber } = useI18n();
  const tabs: Array<{ tab: ResultsTab; label: string }> = [
    {
      tab: "issues",
      label: t("audit.results.tabs.issues", {
        count: formatNumber(issueCount),
      }),
    },
    {
      tab: "pages",
      label: t("audit.results.tabs.pages", { count: formatNumber(pageCount) }),
    },
    ...(hasPerformanceTab
      ? [
          {
            tab: "performance" as const,
            label: t("audit.results.tabs.performance", {
              count: formatNumber(lighthouseCount),
            }),
          },
        ]
      : []),
  ];

  return (
    <DataTableTabs
      value={activeTab}
      onValueChange={(value) => {
        const next = tabs.find((item) => item.tab === value);
        if (next) onTabChange(next.tab);
      }}
      actions={
        <ExportMenu actions={["sheets", "csv", "json"]} onExport={onExport} />
      }
    >
      {tabs.map(({ label, tab }) => (
        <TabsTrigger key={tab} value={tab}>
          {label}
        </TabsTrigger>
      ))}
    </DataTableTabs>
  );
}
