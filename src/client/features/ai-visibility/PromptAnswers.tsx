import type { ReactNode } from "react";
import {
  AI_ENGINE_LABELS,
  type AiObservationRow,
  type AiPrompt,
} from "@/shared/ai-visibility";
import { useI18n } from "@/client/i18n";
import { AnswerContent } from "./AnswerContent";
import { localizeAiFailureMessage, localizeObservationStatus } from "./shared";

export function PromptAnswers({
  projectId,
  prompt,
  observation,
  controls,
}: {
  projectId: string;
  prompt: AiPrompt | undefined;
  observation: AiObservationRow;
  /** Chooses which answer is shown. */
  controls: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <section
      className="overflow-hidden rounded-lg border bg-card border-border"
      aria-label={t("aiVisibility.answers.sectionAriaLabel")}
    >
      <div className="flex flex-wrap items-center gap-3 border-b px-5 py-3 border-border">
        <h2 className="mr-auto text-sm font-semibold">
          {t("aiVisibility.answers.title")}
        </h2>
        {controls}
      </div>
      {prompt && observation.prompt !== prompt.text && (
        <p
          className="border-b px-5 py-3 text-xs text-muted-foreground border-border"
          data-ph-mask
        >
          {t("aiVisibility.answers.collectedPrompt", {
            prompt: observation.prompt,
          })}
        </p>
      )}
      {observation.status === "completed" ? (
        <AnswerContent
          key={observation.id}
          projectId={projectId}
          observationId={observation.id}
        />
      ) : (
        <div className="space-y-2 p-6">
          <p className="text-sm font-medium">
            {AI_ENGINE_LABELS[observation.engine]} ·{" "}
            {localizeObservationStatus(observation.status, t)}
          </p>
          <p className="text-sm text-muted-foreground">
            {observation.error
              ? localizeAiFailureMessage(observation.error, t)
              : t("aiVisibility.answers.unavailable")}
          </p>
          <p className="text-xs text-muted-foreground">
            {t("aiVisibility.answers.excludedNotice")}
          </p>
        </div>
      )}
    </section>
  );
}
