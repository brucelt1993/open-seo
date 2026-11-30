import { tSync } from "@/client/i18n";
import type { CsvValue } from "@/client/lib/csv";
import type { CategoryTab, LighthouseIssue } from "./types";

function issueHeaders(t: typeof tSync): string[] {
  return [
    t("audit.lighthouse.export.category"),
    t("audit.lighthouse.export.severity"),
    t("audit.lighthouse.export.score"),
    t("audit.lighthouse.export.title"),
    t("audit.lighthouse.export.displayValue"),
    t("audit.lighthouse.export.description"),
    t("audit.lighthouse.export.impactMs"),
    t("audit.lighthouse.export.impactBytes"),
    t("audit.lighthouse.export.affectedItems"),
  ];
}

function issuesToRows(issues: LighthouseIssue[]): CsvValue[][] {
  return issues.map((issue) => [
    issue.category,
    issue.severity,
    issue.score ?? "",
    issue.title,
    issue.displayValue ?? "",
    issue.description ?? "",
    issue.impactMs ?? "",
    issue.impactBytes ?? "",
    issue.items.length,
  ]);
}

export function issuesToTable(
  issues: LighthouseIssue[],
  t: typeof tSync = tSync,
) {
  return { headers: issueHeaders(t), rows: issuesToRows(issues) };
}

export function categoryLabel(category: CategoryTab, t: typeof tSync = tSync) {
  switch (category) {
    case "all":
      return t("audit.lighthouse.categories.all");
    case "performance":
      return t("audit.lighthouse.categories.performance");
    case "accessibility":
      return t("audit.lighthouse.categories.accessibility");
    case "best-practices":
      return t("audit.lighthouse.categories.bestPractices");
    case "seo":
      return t("audit.lighthouse.categories.seo");
  }
}
