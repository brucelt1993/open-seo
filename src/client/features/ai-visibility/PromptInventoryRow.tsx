import { cn } from "cn";
import { Link } from "@tanstack/react-router";
import type {
  AiEngine,
  AiObservationRow,
  AiPrompt,
} from "@/shared/ai-visibility";
import { Spinner } from "@/client/components/ui/spinner";
import { TableCell, TableRow } from "@/client/components/ui/table";
import { useI18n } from "@/client/i18n";
import type { AiTrackerPatch } from "@/types/schemas/ai-visibility";
import { PromptActionsMenu } from "./PromptActions";
import {
  CompetitorStack,
  EngineResults,
  PromptRate,
} from "./PromptResultCells";

export function PromptInventoryRow({
  projectId,
  prompt,
  engines,
  rows,
  loading,
  scheduled,
  pending,
  onOpen,
  onEdit,
  onReduce,
  onReview,
  onArchive,
}: {
  projectId: string;
  prompt: AiPrompt;
  engines: AiEngine[];
  rows: AiObservationRow[] | undefined;
  loading: boolean;
  scheduled: boolean;
  pending: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onReduce: (patch: AiTrackerPatch) => void;
  onReview: (patch: AiTrackerPatch) => void;
  onArchive: () => void;
}) {
  const { t } = useI18n();
  const promptRows = rows?.filter((row) => row.promptId === prompt.id);
  const ready = promptHasResults(prompt, rows);
  const running =
    !ready && !!promptRows?.some((row) => row.status === "pending");
  // Without answers there is nothing to inspect yet, so the
  // prompt and its result cells are grayed out.
  const dim = ready ? undefined : "opacity-60";
  return (
    // Any cell opens the prompt; the link keeps it keyboard reachable.
    <TableRow
      className={ready ? "cursor-pointer" : undefined}
      onClick={ready ? onOpen : undefined}
    >
      <TableCell className={cn("min-w-72 py-4 pl-10 first:pl-10", dim)}>
        {ready ? (
          <Link
            to="/p/$projectId/ai-visibility/prompts/$promptId"
            params={{ projectId, promptId: prompt.id }}
            className="whitespace-pre-wrap text-sm font-medium underline-offset-4 hover:text-primary hover:underline"
            data-ph-mask
            // The row navigates too; this keeps new-tab clicks to one tab.
            onClick={(event) => event.stopPropagation()}
          >
            {prompt.text}
          </Link>
        ) : (
          <span
            className="whitespace-pre-wrap text-sm font-medium text-muted-foreground"
            data-ph-mask
          >
            {prompt.text}
          </span>
        )}
        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
          {running && <Spinner className="size-3" />}
          {running
            ? t("aiVisibility.inventory.status.collecting")
            : prompt.paused
              ? t("aiVisibility.inventory.status.paused")
              : t("aiVisibility.inventory.status.active")}{" "}
          ·{" "}
          {prompt.branded
            ? t("aiVisibility.inventory.type.branded")
            : t("aiVisibility.inventory.type.nonBranded")}
        </p>
      </TableCell>
      <TableCell className={dim}>
        <EngineResults engines={engines} rows={promptRows} />
      </TableCell>
      <TableCell className={dim}>
        <CompetitorStack rows={promptRows} loading={loading} />
      </TableCell>
      <TableCell className={dim}>
        <PromptRate rows={promptRows} kind="mentioned" loading={loading} />
      </TableCell>
      <TableCell className={dim}>
        <PromptRate rows={promptRows} kind="cited" loading={loading} />
      </TableCell>
      {/* Menu items portal out, but their clicks still bubble to the row. */}
      <TableCell onClick={(event) => event.stopPropagation()}>
        <div className="flex justify-end">
          <PromptActionsMenu
            label={t("aiVisibility.inventory.promptActionsAriaLabel", {
              prompt: prompt.text,
            })}
            kind="prompt"
            paused={prompt.paused}
            scheduled={scheduled}
            pending={pending}
            onEdit={onEdit}
            onTogglePause={() => {
              const patch = {
                prompts: [
                  {
                    id: prompt.id,
                    text: prompt.text,
                    paused: !prompt.paused,
                  },
                ],
              };
              if (prompt.paused) onReview(patch);
              else onReduce(patch);
            }}
            onArchive={onArchive}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}

/**
 * The tracker state knows earlier runs; answers arriving in the current run
 * unlock a prompt before the state refreshes.
 */
export function promptHasResults(
  prompt: AiPrompt,
  rows: AiObservationRow[] | undefined,
) {
  return (
    prompt.hasResults ||
    !!rows?.some(
      (row) => row.promptId === prompt.id && row.answerStatus === "answered",
    )
  );
}
