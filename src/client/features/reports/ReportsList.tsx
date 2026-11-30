import { Link } from "@tanstack/react-router";
import { Trash2 } from "lucide-react";
import { ReportIllustration } from "@/client/components/EmptyIllustrations";
import { EmptyState } from "@/client/components/EmptyState";
import { Button } from "@/client/components/ui/button";
import { RowActionsMenu } from "@/client/components/RowActionsMenu";
import { DropdownMenuItem } from "@/client/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { formatCreatedBy } from "@/client/features/reports/shared";
import { useI18n } from "@/client/i18n";
import type { ReportListItem } from "@/serverFunctions/reports";
import { REPORT_APP_LIST_LIMIT } from "@/types/schemas/reports";

export function ReportsList({
  projectId,
  reports,
  onDelete,
}: {
  projectId: string;
  reports: ReportListItem[];
  onDelete: (report: ReportListItem) => void;
}) {
  const { t, formatRelativeTime, formatNumber } = useI18n();

  if (reports.length === 0) {
    return (
      <EmptyState
        illustration={<ReportIllustration />}
        title={t("reports.list.emptyTitle")}
        description={t("reports.list.emptyDescription")}
        action={
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link to="/ai" />}
          >
            {t("reports.list.setupAgent")}
          </Button>
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      <TableCard>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("reports.list.columns.title")}</TableHead>
              <TableHead>{t("reports.list.columns.createdBy")}</TableHead>
              <TableHead>{t("reports.list.columns.type")}</TableHead>
              <TableHead>{t("reports.list.columns.updated")}</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.map((report) => (
              <TableRow key={report.id}>
                <TableCell className="max-w-[420px]">
                  <Link
                    to="/p/$projectId/reports/$reportId"
                    params={{ projectId, reportId: report.id }}
                    className="font-medium hover:underline"
                  >
                    {report.title}
                  </Link>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatCreatedBy(report)}
                </TableCell>
                {/* The template the report was written from, else the skill
                    that produced it: what a reader needs to tell two reports
                    on the same site apart. */}
                <TableCell className="text-muted-foreground">
                  {report.templateName ?? report.skill ?? "—"}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {formatRelativeTime(report.updatedAt)}
                </TableCell>
                <TableCell className="w-10 text-right">
                  <RowActionsMenu
                    label={t("reports.list.actionsAriaLabel", {
                      title: report.title,
                    })}
                  >
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => onDelete(report)}
                    >
                      <Trash2 />
                      {t("common.actions.delete")}
                    </DropdownMenuItem>
                  </RowActionsMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableCard>
      {reports.length === REPORT_APP_LIST_LIMIT ? (
        <p className="text-xs text-muted-foreground">
          {t("reports.list.recentLimitNote", {
            count: formatNumber(REPORT_APP_LIST_LIMIT),
          })}
        </p>
      ) : null}
    </div>
  );
}
