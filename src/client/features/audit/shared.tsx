import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Ban,
  CheckCircle,
  FileWarning,
  Info,
  TriangleAlert,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/client/components/ui/badge";
import { Spinner } from "@/client/components/ui/spinner";
import {
  formatDate as formatI18nDate,
  formatDateTime as formatI18nDateTime,
  RichText,
  useI18n,
  type AppLocale,
  type TranslationKey,
} from "@/client/i18n";
import { getAuditCapabilities } from "@/serverFunctions/audit";
import type { IssueSeverity } from "@/shared/audit-issues";
import { AuditStatus } from "@/shared/audit-status";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";

export function extractPathname(url: string): string {
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

export function extractHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function formatDate(dateStr: string, locale?: AppLocale): string {
  return formatI18nDate(
    parseDbTimestamp(dateStr),
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    },
    locale,
  );
}

export function formatStartedAt(dateStr: string, locale?: AppLocale): string {
  return formatI18nDateTime(
    parseDbTimestamp(dateStr),
    {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    },
    locale,
  );
}

export function StatusBadge({ status }: { status: AuditStatus }) {
  const { t } = useI18n();

  if (status === AuditStatus.Running) {
    return (
      <Badge variant="info">
        <Spinner /> {t("audit.status.running")}
      </Badge>
    );
  }

  if (status === AuditStatus.Completed) {
    return (
      <Badge variant="success">
        <CheckCircle /> {t("audit.status.done")}
      </Badge>
    );
  }

  if (status === AuditStatus.Refused) {
    return (
      <Badge variant="destructive">
        <Ban /> {t("audit.status.blocked")}
      </Badge>
    );
  }

  return (
    <Badge variant="destructive">
      <AlertCircle /> {t("audit.status.failed")}
    </Badge>
  );
}

export function HttpStatusBadge({ code }: { code: number | null }) {
  if (!code) return <Badge variant="outline">-</Badge>;
  const variant =
    code >= 200 && code < 300
      ? "success"
      : code >= 300 && code < 400
        ? "warning"
        : "destructive";
  return <Badge variant={variant}>{code}</Badge>;
}

type ScoreTone = "success" | "warning" | "destructive";

/** Lighthouse score bands: 90 and up is good, 50 to 89 needs work, below 50 is poor. */
export function scoreTone(score: number | null): ScoreTone | null {
  if (score == null) return null;
  if (score >= 90) return "success";
  if (score >= 50) return "warning";
  return "destructive";
}

export const SCORE_TEXT_CLASS: Record<ScoreTone, string> = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
};

export function LighthouseScoreBadge({ score }: { score: number | null }) {
  const { formatNumber } = useI18n();
  const tone = scoreTone(score);
  if (tone == null || score == null) {
    return <span className="text-xs text-muted-foreground">-</span>;
  }
  return (
    <span className={cn("text-sm font-medium", SCORE_TEXT_CLASS[tone])}>
      {formatNumber(score)}
    </span>
  );
}

const SEVERITY_BADGE: Record<
  IssueSeverity,
  { variant: "destructive" | "warning" | "info"; icon: LucideIcon }
> = {
  critical: { variant: "destructive", icon: FileWarning },
  warning: { variant: "warning", icon: TriangleAlert },
  info: { variant: "info", icon: Info },
};

export const SEVERITY_LABEL_KEYS = {
  critical: "audit.severity.critical",
  warning: "audit.severity.warning",
  info: "audit.severity.info",
} as const satisfies Record<IssueSeverity, TranslationKey>;

/** The one way audit and Lighthouse pages show an issue severity. */
export function SeverityBadge({
  severity,
  children,
  title,
}: {
  severity: IssueSeverity;
  children: ReactNode;
  title?: string;
}) {
  const { variant, icon: Icon } = SEVERITY_BADGE[severity];
  return (
    <Badge variant={variant} title={title}>
      <Icon />
      {children}
    </Badge>
  );
}

/** Whether this deployment can render JavaScript in site audits. */
export function useAuditCapabilities(projectId: string) {
  return useQuery({
    queryKey: ["audit-capabilities", projectId],
    queryFn: () => getAuditCapabilities({ data: { projectId } }),
  });
}

/** What to do when a site's bot protection blocked the crawler. */
export function BotProtectionAdvice({
  projectId,
  rendered,
}: {
  projectId: string;
  /** Whether this audit already rendered JavaScript. */
  rendered: boolean;
}) {
  const canRender =
    useAuditCapabilities(projectId).data?.canRenderJavaScript === true;
  const messageKey =
    !rendered && canRender
      ? "audit.advice.botProtection.canRender"
      : rendered
        ? "audit.advice.botProtection.rendered"
        : "audit.advice.botProtection.desktopOnly";

  return (
    <RichText
      id={messageKey}
      components={{
        libreCrawl: (children) => (
          <a
            href="https://github.com/PhialsBasement/LibreCrawl"
            target="_blank"
            rel="noreferrer"
          >
            {children}
          </a>
        ),
        screamingFrog: (children) => (
          <a
            href="https://www.screamingfrog.co.uk/seo-spider/"
            target="_blank"
            rel="noreferrer"
          >
            {children}
          </a>
        ),
      }}
    />
  );
}
