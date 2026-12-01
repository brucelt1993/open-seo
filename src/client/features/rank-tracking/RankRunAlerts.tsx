import type { ReactNode } from "react";
import { AlertTriangle, Clock } from "lucide-react";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { InsufficientCreditsError } from "@/client/features/billing/InsufficientCreditsError";
import { RichText, useI18n } from "@/client/i18n";
import {
  isOutOfCreditsRunError,
  RANK_CHECK_DELAYED_ERROR,
} from "@/shared/rank-tracking";
import type { useRankRunPolling } from "./useRankRunPolling";

const alertComponents = {
  lead: (children: ReactNode) => (
    <span className="font-medium">{children}</span>
  ),
  link: (children: ReactNode) => (
    <a
      href="https://openseo.so/blogs/state-of-rank-tracking-november-2026"
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium underline underline-offset-4"
    >
      {children}
    </a>
  ),
};

/** The latest rank check's state: running, delayed, stale, failed, or incomplete. */
export function RankRunAlerts({
  run,
}: {
  run: ReturnType<typeof useRankRunPolling>;
}) {
  const { t } = useI18n();
  if (!run) return null;

  if (run.maybeStale) {
    return (
      <Alert variant="warning">
        <AlertTriangle />
        <AlertDescription className="text-foreground">
          {t("rankTracking.runAlerts.stale")}
        </AlertDescription>
      </Alert>
    );
  }

  if (run.isDelayed) {
    return (
      <Alert variant="warning">
        <Clock />
        <AlertDescription className="text-foreground">
          <p>
            <RichText
              id="rankTracking.runAlerts.delayed"
              components={alertComponents}
            />
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  if (run.status === "pending" || run.status === "running") {
    return (
      <Alert variant="info">
        <Clock />
        <AlertDescription className="text-foreground">
          <p>
            <RichText
              id="rankTracking.runAlerts.running"
              components={alertComponents}
            />
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  if (run.status === "failed" && isOutOfCreditsRunError(run.errorMessage)) {
    return (
      <InsufficientCreditsError
        title={t("rankTracking.runAlerts.outOfCreditsTitle")}
      />
    );
  }

  if (
    run.status === "failed" &&
    run.errorMessage === RANK_CHECK_DELAYED_ERROR
  ) {
    return (
      <Alert variant="warning">
        <AlertTriangle />
        <AlertDescription className="text-foreground">
          <p>
            <RichText
              id="rankTracking.runAlerts.failedDelayed"
              components={alertComponents}
            />
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  if (run.status === "failed") {
    return (
      <Alert variant="warning">
        <AlertTriangle />
        <AlertDescription className="text-foreground">
          <p>
            <RichText
              id="rankTracking.runAlerts.failed"
              components={alertComponents}
            />
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  // A completed run only has an error message when some checks have no result.
  if (run.status === "completed" && run.errorMessage) {
    return (
      <Alert variant="warning">
        <AlertTriangle />
        <AlertDescription className="text-foreground">
          <p>
            <RichText
              id="rankTracking.runAlerts.partialCompleted"
              components={alertComponents}
            />
          </p>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}
