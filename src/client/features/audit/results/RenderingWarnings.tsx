import { ShieldAlert } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import type { AuditResultsData } from "@/client/features/audit/results/types";
import { pluralKey, useI18n } from "@/client/i18n";

/** Report notices about JavaScript: app shells, and pages a render missed. */
export function RenderingWarnings({ data }: { data: AuditResultsData }) {
  const { t, formatNumber } = useI18n();
  const rendered = data.audit.config.renderJavaScript;
  const hasShells = data.issueGroups.some(
    (group) => group.issueType === "javascript-rendering-suspected",
  );
  const unreadCount = data.fetchClassCounts.error;

  return (
    <>
      {hasShells && (
        <Alert variant="warning">
          <ShieldAlert />
          <AlertTitle>{t("audit.results.rendering.shellsTitle")}</AlertTitle>
          <AlertDescription>
            {rendered
              ? t("audit.results.rendering.shellsDescriptionRendered")
              : t("audit.results.rendering.shellsDescriptionUnrendered")}
          </AlertDescription>
        </Alert>
      )}

      {rendered && unreadCount > 0 && (
        <Alert variant="warning">
          <ShieldAlert />
          <AlertTitle>
            {t(
              pluralKey(
                unreadCount,
                "audit.results.rendering.unreadTitleOne",
                "audit.results.rendering.unreadTitleOther",
              ),
              { count: formatNumber(unreadCount) },
            )}
          </AlertTitle>
          <AlertDescription>
            {t("audit.results.rendering.unreadDescription")}
          </AlertDescription>
        </Alert>
      )}

      {rendered && (
        <p className="text-sm text-muted-foreground">
          {t("audit.results.rendering.enabledNote")}
        </p>
      )}
    </>
  );
}
