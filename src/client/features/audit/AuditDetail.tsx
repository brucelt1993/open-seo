import { AlertCircle } from "lucide-react";
import { BackButton } from "@/client/components/PageHeader";
import { useQuery } from "@tanstack/react-query";
import { QueryError, QueryState } from "@/client/components/QueryState";
import { SkeletonPage } from "@/client/components/SkeletonPresets";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Badge } from "@/client/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/client/components/ui/progress";
import { Spinner } from "@/client/components/ui/spinner";
import {
  getAuditSummary,
  getAuditStatus,
  getCrawlProgress,
} from "@/serverFunctions/audit";
import { ResultsView } from "@/client/features/audit/results/ResultsView";
import {
  extractHostname,
  extractPathname,
  formatStartedAt,
  HttpStatusBadge,
  StatusBadge,
} from "@/client/features/audit/shared";
import { pluralKey, RichText, useI18n } from "@/client/i18n";
import { SUPPORT_EMAIL } from "@/client/lib/support";
import { AuditStatus } from "@/shared/audit-status";

export function AuditDetail({
  projectId,
  auditId,
  tab,
  onBack,
  onTabChange,
}: {
  projectId: string;
  auditId: string;
  tab: string;
  onBack: () => void;
  onTabChange: (tab: "issues" | "pages" | "performance") => void;
}) {
  const { locale, t, formatNumber } = useI18n();
  const statusQuery = useQuery({
    queryKey: ["audit-status", projectId, auditId],
    queryFn: () => getAuditStatus({ data: { projectId, auditId } }),
    refetchInterval: (query) => {
      const data = query.state.data;
      return data?.status === AuditStatus.Running ? 3000 : false;
    },
  });

  const isFailed = statusQuery.data?.status === AuditStatus.Failed;
  const isRunning = statusQuery.data?.status === AuditStatus.Running;
  const isFinished = statusQuery.data !== undefined && !isRunning;

  // Failed audits keep whatever pages were crawled before the failure
  // (persistence is per-batch), so fetch results for them too and show the
  // partial crawl instead of a dead end.
  const resultsQuery = useQuery({
    queryKey: ["audit-results", projectId, auditId],
    queryFn: () => getAuditSummary({ data: { projectId, auditId } }),
    enabled: isFinished,
  });

  // isPending (not isLoading) also covers a fetch paused while offline, so
  // past these two returns the status is always loaded.
  if (statusQuery.isPending) {
    return <SkeletonPage />;
  }

  if (statusQuery.isError) {
    return (
      <div className="px-4 py-4 md:px-6 md:py-6">
        <div className="mx-auto max-w-7xl space-y-4">
          <BackButton onClick={onBack}>
            {t("audit.detail.allAudits")}
          </BackButton>
          <QueryError
            fallback={t("audit.detail.loadError")}
            onRetry={() => void statusQuery.refetch()}
            isRetrying={statusQuery.isFetching}
          />
        </div>
      </div>
    );
  }

  const status = statusQuery.data;
  const partialPageCount = isFailed ? (resultsQuery.data?.pageCount ?? 0) : 0;
  const failedWithResults = isFailed && partialPageCount > 0;
  // Wait for the results fetch before choosing between the "partial results"
  // banner and the zero-page banner, so the zero-page banner doesn't flash.
  const failedWithoutResults =
    isFailed && resultsQuery.isSuccess && !failedWithResults;

  return (
    <div className="px-4 py-4 md:px-6 md:py-6 pb-24 md:pb-8 overflow-auto">
      <div className="mx-auto max-w-7xl space-y-4">
        <div className="space-y-3">
          <BackButton onClick={onBack}>
            {t("audit.detail.allAudits")}
          </BackButton>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="text-2xl font-semibold tracking-tight">
                {extractHostname(status.startUrl)}
              </h1>
              {!isRunning && <StatusBadge status={status.status} />}
            </div>
            <p className="text-sm text-muted-foreground">
              {t("audit.detail.startedMeta", {
                date: formatStartedAt(status.startedAt, locale),
              })}
            </p>
          </div>
        </div>

        {isRunning && (
          <ProgressCard
            projectId={projectId}
            auditId={auditId}
            status={status}
          />
        )}

        {failedWithoutResults && (
          <Alert variant="destructive">
            <AlertCircle />
            <AlertTitle>{t("audit.detail.stoppedZeroPagesTitle")}</AlertTitle>
            <AlertDescription>
              <p>
                <RichText
                  id="audit.detail.stoppedDescription"
                  values={{ email: SUPPORT_EMAIL }}
                  components={{
                    email: (children) => (
                      <a href={`mailto:${SUPPORT_EMAIL}`}>{children}</a>
                    ),
                  }}
                />
              </p>
              {status.errorCode ? (
                <p className="font-mono text-xs">
                  {t("audit.detail.errorCode", { code: status.errorCode })}
                </p>
              ) : null}
            </AlertDescription>
          </Alert>
        )}

        {failedWithResults && (
          <Alert variant="warning">
            <AlertCircle />
            <AlertTitle>
              {t(
                pluralKey(
                  partialPageCount,
                  "audit.detail.stoppedPartialTitleOne",
                  "audit.detail.stoppedPartialTitleOther",
                ),
                { count: formatNumber(partialPageCount) },
              )}
            </AlertTitle>
            <AlertDescription>
              <RichText
                id="audit.detail.stoppedPartialDescription"
                values={{ email: SUPPORT_EMAIL }}
                components={{
                  email: (children) => (
                    <a href={`mailto:${SUPPORT_EMAIL}`}>{children}</a>
                  ),
                }}
              />
            </AlertDescription>
          </Alert>
        )}

        {isFinished && (
          <QueryState
            query={resultsQuery}
            errorFallback={t("audit.detail.resultsLoadError")}
          >
            {(data) =>
              (!isFailed || failedWithResults) && (
                <ResultsView
                  projectId={projectId}
                  data={data}
                  tab={tab}
                  onTabChange={onTabChange}
                />
              )
            }
          </QueryState>
        )}
      </div>
    </div>
  );
}

function ProgressCard({
  projectId,
  auditId,
  status,
}: {
  projectId: string;
  auditId: string;
  status: {
    pagesCrawled: number;
    pagesTotal: number;
    lighthouseTotal: number;
    lighthouseCompleted: number;
    lighthouseFailed: number;
    currentPhase: string | null;
  };
}) {
  const { t, formatNumber, formatDateTime } = useI18n();
  const crawlProgress =
    status.pagesTotal > 0
      ? Math.round((status.pagesCrawled / status.pagesTotal) * 100)
      : 0;
  const lighthouseDone = status.lighthouseCompleted + status.lighthouseFailed;
  const lighthouseProgress =
    status.lighthouseTotal > 0
      ? Math.round((lighthouseDone / status.lighthouseTotal) * 100)
      : 0;
  const isLighthousePhase = status.currentPhase === "lighthouse";
  const phaseLabel =
    status.currentPhase === "discovery"
      ? t("audit.progress.phase.discovery")
      : status.currentPhase === "crawling"
        ? t("audit.progress.phase.crawling")
        : status.currentPhase === "lighthouse"
          ? t("audit.progress.phase.lighthouse")
          : status.currentPhase === "finalizing"
            ? t("audit.progress.phase.finalizing")
            : t("audit.progress.phase.running");
  const progress = isLighthousePhase ? lighthouseProgress : crawlProgress;

  const crawlProgressQuery = useQuery({
    queryKey: ["audit-crawl-progress", projectId, auditId],
    queryFn: () => getCrawlProgress({ data: { projectId, auditId } }),
    refetchInterval: 1500,
  });

  const crawledUrls = crawlProgressQuery.data ?? [];

  return (
    <div className="space-y-3">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-medium">
            <Spinner className="text-primary" aria-hidden />
            {isLighthousePhase
              ? t("audit.progress.runningLighthouse")
              : t("audit.progress.crawlingPages")}
          </CardTitle>
          <CardAction>
            <Badge variant="secondary">{phaseLabel}</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <Progress value={progress}>
            <ProgressLabel className="font-normal">
              {isLighthousePhase
                ? status.lighthouseFailed > 0
                  ? t("audit.progress.lighthouseChecksWithFailed", {
                      done: formatNumber(lighthouseDone),
                      total: formatNumber(status.lighthouseTotal),
                      failed: formatNumber(status.lighthouseFailed),
                    })
                  : t("audit.progress.lighthouseChecks", {
                      done: formatNumber(lighthouseDone),
                      total: formatNumber(status.lighthouseTotal),
                    })
                : t("audit.progress.crawledProgress", {
                    crawled: formatNumber(status.pagesCrawled),
                    total: formatNumber(status.pagesTotal),
                  })}
            </ProgressLabel>
            <ProgressValue />
          </Progress>
        </CardContent>
      </Card>

      {crawledUrls.length > 0 && (
        <Card size="sm">
          <CardHeader>
            <CardTitle className="font-medium text-muted-foreground">
              {t("audit.progress.crawledPagesTitle", {
                count: formatNumber(crawledUrls.length),
              })}
            </CardTitle>
            <CardAction className="text-xs text-muted-foreground">
              {t("common.time.updatedAt", {
                time: formatDateTime(crawledUrls[0].crawledAt, {
                  hour: "numeric",
                  minute: "2-digit",
                  second: "2-digit",
                }),
              })}
            </CardAction>
          </CardHeader>
          <CardContent className="max-h-[400px] overflow-y-auto">
            {crawledUrls.map((entry, i) => (
              <ProgressRow
                key={`${entry.url}-${entry.crawledAt}`}
                entry={entry}
                index={i}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ProgressRow({
  entry,
  index,
}: {
  entry: {
    url: string;
    statusCode: number | null;
    title: string | null;
    crawledAt: number;
  };
  index: number;
}) {
  const pathname = extractPathname(entry.url);

  return (
    <div
      className={`flex items-center justify-between gap-3 px-2 py-1.5 rounded text-sm ${
        index === 0
          ? "bg-primary/5 animate-in fade-in slide-in-from-top-1 duration-300"
          : ""
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <HttpStatusBadge code={entry.statusCode} />
        <span className="truncate text-foreground/80" title={entry.url}>
          {pathname}
        </span>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        {entry.title && (
          <span
            className="text-xs text-muted-foreground truncate max-w-[260px] hidden md:block"
            title={entry.title}
          >
            {entry.title}
          </span>
        )}
      </div>
    </div>
  );
}
