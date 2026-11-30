import { toast } from "sonner";
import type {
  AuditIssueRow,
  AuditLighthouseRow,
  AuditPageRow,
} from "@/client/features/audit/results/types";
import { tSync } from "@/client/i18n";
import { getLocalizedIssueDescriptor } from "@/client/i18n/auditIssues";
import type { CsvValue } from "@/client/lib/csv";
import { exportRows } from "@/client/lib/exportRows";
import { getAuditIssues, getAuditPages } from "@/serverFunctions/audit";
import { AUDIT_ROWS_MAX_PAGE_SIZE } from "@/types/schemas/audit";

type AuditExportFormat = "csv" | "json" | "sheets";
type AuditRef = { projectId: string; auditId: string };

/**
 * Loads every row a page at a time. A large audit is too big for one Worker
 * request, but small enough to assemble in the browser for a download.
 */
async function fetchAllRows<T>(
  fetchPage: (page: number) => Promise<T[]>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let page = 1; ; page += 1) {
    const batch = await fetchPage(page);
    rows.push(...batch);
    if (batch.length < AUDIT_ROWS_MAX_PAGE_SIZE) return rows;
  }
}

async function withExportToast(
  run: () => Promise<void>,
  t: typeof tSync = tSync,
) {
  const toastId = toast.loading(t("audit.export.preparingToast"));
  try {
    await run();
  } catch {
    toast.error(t("audit.export.failedToast"));
  } finally {
    toast.dismiss(toastId);
  }
}

function issuesHeaders(t: typeof tSync): string[] {
  return [
    t("audit.export.issues.severity"),
    t("audit.export.issues.issue"),
    t("audit.export.issues.url"),
    t("audit.export.issues.details"),
    t("audit.export.issues.howToFix"),
  ];
}

function issuesRows(issues: AuditIssueRow[], t: typeof tSync): CsvValue[][] {
  return issues.map((issue) => {
    const descriptor = getLocalizedIssueDescriptor(issue.issueType, t);
    return [
      issue.severity,
      descriptor?.title ?? issue.issueType,
      issue.pageUrl,
      issue.detailsJson ?? "",
      descriptor?.howToFix ?? "",
    ];
  });
}

export function exportIssues(
  ref: AuditRef,
  format: AuditExportFormat,
  t: typeof tSync = tSync,
) {
  void withExportToast(async () => {
    const issues = await fetchAllRows((page) =>
      getAuditIssues({
        data: { ...ref, page, pageSize: AUDIT_ROWS_MAX_PAGE_SIZE },
      }),
    );
    await exportRows({
      format,
      feature: "audit_issues",
      headers: issuesHeaders(t),
      rows: issuesRows(issues, t),
      filename: "audit-issues",
      records:
        format === "json"
          ? issues.map((issue) => {
              const descriptor = getLocalizedIssueDescriptor(
                issue.issueType,
                t,
              );
              return {
                severity: issue.severity,
                issueType: issue.issueType,
                issue: descriptor?.title ?? issue.issueType,
                url: issue.pageUrl,
                details: issue.detailsJson
                  ? (JSON.parse(issue.detailsJson) as unknown)
                  : null,
                howToFix: descriptor?.howToFix ?? null,
              };
            })
          : undefined,
    });
  }, t);
}

function pagesHeaders(t: typeof tSync): string[] {
  return [
    t("audit.export.pages.url"),
    t("audit.export.pages.status"),
    t("audit.export.pages.title"),
    t("audit.export.pages.h1"),
    t("audit.export.pages.words"),
    t("audit.export.pages.images"),
    t("audit.export.pages.missingAlt"),
    t("audit.export.pages.responseTimeMs"),
  ];
}

function pagesRows(pages: AuditPageRow[]): CsvValue[][] {
  return pages.map((page) => [
    page.url,
    page.statusCode,
    page.title ?? "",
    page.h1Count,
    page.wordCount,
    page.imagesTotal,
    page.imagesMissingAlt,
    page.responseTimeMs,
  ]);
}

export function exportPages(
  ref: AuditRef,
  format: AuditExportFormat,
  t: typeof tSync = tSync,
) {
  void withExportToast(async () => {
    const pages = await fetchAllRows(async (page) => {
      const result = await getAuditPages({
        data: { ...ref, page, pageSize: AUDIT_ROWS_MAX_PAGE_SIZE },
      });
      return result.rows;
    });
    await exportRows({
      format,
      feature: "audit_pages",
      headers: pagesHeaders(t),
      rows: pagesRows(pages),
      filename: "audit-pages",
      records: pages.map((page) => ({
        url: page.url,
        statusCode: page.statusCode,
        title: page.title ?? "",
        h1Count: page.h1Count,
        wordCount: page.wordCount,
        imagesTotal: page.imagesTotal,
        imagesMissingAlt: page.imagesMissingAlt,
        responseTimeMs: page.responseTimeMs,
      })),
    });
  }, t);
}

function performanceHeaders(t: typeof tSync): string[] {
  return [
    t("audit.export.performance.url"),
    t("audit.export.performance.device"),
    t("audit.export.performance.performance"),
    t("audit.export.performance.accessibility"),
    t("audit.export.performance.seo"),
    t("audit.export.performance.lcpMs"),
    t("audit.export.performance.cls"),
    t("audit.export.performance.inpMs"),
    t("audit.export.performance.ttfbMs"),
  ];
}

export function exportPerformance(
  lighthouse: AuditLighthouseRow[],
  format: AuditExportFormat,
  t: typeof tSync = tSync,
) {
  void exportRows({
    format,
    feature: "audit_performance",
    headers: performanceHeaders(t),
    rows: lighthouse.map((result) => [
      result.pageUrl ?? "",
      result.strategy,
      result.performanceScore,
      result.accessibilityScore,
      result.seoScore,
      result.lcpMs,
      result.cls,
      result.inpMs,
      result.ttfbMs,
    ]),
    filename: "audit-performance",
    records: lighthouse.map((result) => ({
      url: result.pageUrl ?? "",
      strategy: result.strategy,
      performance: result.performanceScore,
      accessibility: result.accessibilityScore,
      seo: result.seoScore,
      lcpMs: result.lcpMs,
      cls: result.cls,
      inpMs: result.inpMs,
      ttfbMs: result.ttfbMs,
    })),
  });
}
