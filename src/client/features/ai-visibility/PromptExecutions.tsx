import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { useI18n } from "@/client/i18n";
import type { AiObservationRow, AiRun } from "@/shared/ai-visibility";
import { EngineLabel } from "./EngineLabel";
import {
  aiDate,
  AiMatchBadge,
  localizeNoAnswerLabel,
  localizeObservationStatus,
} from "./shared";

export interface PromptExecution {
  observation: AiObservationRow;
  run: Pick<AiRun, "id" | "createdAt" | "trigger">;
}

export function PromptExecutions({
  executions,
  selectedId,
  onSelect,
}: {
  executions: PromptExecution[];
  selectedId: string | undefined;
  onSelect: (id: string) => void;
}) {
  const { t, locale, formatNumber } = useI18n();
  return (
    <section
      aria-label={t("aiVisibility.executions.ariaLabel")}
      className="overflow-hidden rounded-lg border border-border bg-card"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <h2 className="text-sm font-medium">
          {t("aiVisibility.executions.title")}
        </h2>
        <span className="text-xs text-muted-foreground">
          {t("aiVisibility.executions.periodCount", {
            count: formatNumber(executions.length),
          })}
        </span>
      </div>
      <div
        className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px_140px] gap-3 border-b border-border px-4 py-2 text-xs text-muted-foreground sm:grid"
        aria-hidden="true"
      >
        <span>{t("aiVisibility.executions.columns.date")}</span>
        <span>{t("aiVisibility.executions.columns.engine")}</span>
        <span>{t("aiVisibility.executions.columns.brandMentioned")}</span>
        <span>{t("aiVisibility.executions.columns.ownedCitation")}</span>
      </div>
      <ul
        className="max-h-64 overflow-y-auto sm:max-h-44"
        aria-label={t("aiVisibility.executions.listAriaLabel")}
      >
        {executions.map(({ observation, run }) => {
          const own = observation.brands.find((brand) => brand.own);
          const answered = observation.answerStatus === "answered";
          const status =
            observation.status !== "completed"
              ? localizeObservationStatus(observation.status, t)
              : observation.answerStatus === "no_answer"
                ? localizeNoAnswerLabel(observation.engine, t)
                : t("aiVisibility.cells.answerUnavailable");
          return (
            <li
              key={observation.id}
              className="border-b border-border last:border-0"
            >
              <Button
                variant="ghost"
                aria-pressed={selectedId === observation.id}
                onClick={() => onSelect(observation.id)}
                className="grid h-auto w-full grid-cols-2 justify-items-start gap-x-3 gap-y-2 rounded-none px-4 py-2.5 text-left font-normal aria-pressed:bg-primary/10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_140px_140px]"
              >
                <span className="whitespace-normal text-xs text-muted-foreground">
                  {aiDate(observation.collectedAt ?? run.createdAt, locale)}
                  {run.trigger !== "manual" && (
                    <span className="ml-2 hidden text-[0.625rem] lg:inline">
                      {run.trigger === "baseline"
                        ? t("aiVisibility.executions.trigger.baseline")
                        : t("aiVisibility.executions.trigger.scheduled")}
                    </span>
                  )}
                </span>
                <span className="text-xs">
                  <EngineLabel engine={observation.engine} />
                </span>
                {answered ? (
                  <>
                    <AiMatchBadge value={own?.mentioned ?? false} />
                    <AiMatchBadge
                      value={own?.cited ?? false}
                      positive="Cited"
                    />
                  </>
                ) : (
                  <Badge
                    variant={
                      observation.status === "failed"
                        ? "destructive"
                        : "secondary"
                    }
                    className="col-span-2"
                  >
                    {status}
                  </Badge>
                )}
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
