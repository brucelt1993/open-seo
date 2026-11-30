import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronRight } from "lucide-react";
import type {
  AiEngine,
  AiObservationRow,
  AiPrompt,
} from "@/shared/ai-visibility";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { Button } from "@/client/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { PromptActionsMenu } from "./PromptActions";
import { PromptInventoryRow } from "./PromptInventoryRow";
import { RenameTopicDialog } from "./RenameTopicDialog";
import { CompetitorStack, PromptRate } from "./PromptResultCells";
import { pluralKey, useI18n } from "@/client/i18n";
import type { AiTrackerPatch } from "@/types/schemas/ai-visibility";

export enum BrandedFilter {
  All = "all",
  NonBranded = "neutral",
  Branded = "branded",
}

export function PromptInventory({
  projectId,
  prompts,
  topics,
  search,
  brandedFilter,
  engines,
  rows,
  loading,
  scheduled,
  pending,
  onEdit,
  onReduce,
  onReview,
}: {
  projectId: string;
  /** Unarchived prompts; topic pause and archive act on all of them. */
  prompts: AiPrompt[];
  topics: string[];
  search: string;
  brandedFilter: BrandedFilter;
  engines: AiEngine[];
  rows: AiObservationRow[] | undefined;
  /** The run's answers are still loading; prompts show before their rates. */
  loading: boolean;
  /** Whether the tracker has a schedule; pausing only skips scheduled runs. */
  scheduled: boolean;
  pending: boolean;
  onEdit: (prompt: AiPrompt) => void;
  /** Saves with no cost review: pause, archive and topic changes add no answers. */
  onReduce: (patch: AiTrackerPatch) => void;
  onReview: (patch: AiTrackerPatch) => void;
}) {
  const { t, formatNumber } = useI18n();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [archiving, setArchiving] = useState<{
    kind: "prompt" | "topic";
    name: string;
    promptIds: string[];
  } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const matches = (prompt: AiPrompt) =>
    (brandedFilter === BrandedFilter.All ||
      prompt.branded === (brandedFilter === BrandedFilter.Branded)) &&
    (!search ||
      prompt.text.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  if (!prompts.some(matches))
    return (
      <p className="p-8 text-center text-sm text-muted-foreground">
        {t("aiVisibility.inventory.empty")}
      </p>
    );
  return (
    <>
      <Table className="min-w-[900px]">
        <TableHeader>
          <TableRow>
            <TableHead className="w-full">
              {t("aiVisibility.inventory.columns.promptsByTopic")}
            </TableHead>
            <TableHead>{t("aiVisibility.inventory.columns.engines")}</TableHead>
            <TableHead>
              {t("aiVisibility.inventory.columns.competitorsNamed")}
            </TableHead>
            <TableHead>
              {t("aiVisibility.inventory.columns.brandMentions")}
            </TableHead>
            <TableHead>
              {t("aiVisibility.inventory.columns.ownedCitations")}
            </TableHead>
            <TableHead>
              <span className="sr-only">
                {t("aiVisibility.inventory.columns.manageTrackingAriaLabel")}
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        {topics.map((topic) => {
          const topicPrompts = prompts.filter(
            (prompt) => prompt.topic === topic,
          );
          const shownPrompts = topicPrompts.filter(matches);
          if (!shownPrompts.length) return null;
          const paused = topicPrompts.every((prompt) => prompt.paused);
          const topicRows = rows?.filter((row) =>
            shownPrompts.some((prompt) => prompt.id === row.promptId),
          );
          const open = !collapsed.includes(topic);
          return (
            <TableBody key={topic}>
              <TableRow className="bg-muted/40 hover:bg-muted/40">
                <TableCell colSpan={2} className="py-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex h-auto items-center justify-start gap-2 px-0 text-left hover:bg-transparent aria-expanded:bg-transparent"
                    aria-expanded={open}
                    onClick={() =>
                      setCollapsed((names) =>
                        open
                          ? [...names, topic]
                          : names.filter((name) => name !== topic),
                      )
                    }
                  >
                    {open ? <ChevronDown /> : <ChevronRight />}
                    <span className="inline-flex items-center gap-2">
                      {topic}
                      <span className="text-xs font-normal text-muted-foreground">
                        {t(
                          pluralKey(
                            shownPrompts.length,
                            "aiVisibility.inventory.topicPromptCountOne",
                            "aiVisibility.inventory.topicPromptCountOther",
                          ),
                          { count: formatNumber(shownPrompts.length) },
                        )}
                        {paused
                          ? t("aiVisibility.inventory.topicPausedSuffix")
                          : ""}
                      </span>
                    </span>
                  </Button>
                </TableCell>
                <TableCell>
                  <CompetitorStack rows={topicRows} loading={loading} />
                </TableCell>
                <TableCell>
                  <PromptRate
                    rows={topicRows}
                    kind="mentioned"
                    loading={loading}
                  />
                </TableCell>
                <TableCell>
                  <PromptRate rows={topicRows} kind="cited" loading={loading} />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end">
                    <PromptActionsMenu
                      label={t("aiVisibility.inventory.topicActionsAriaLabel", {
                        topic,
                      })}
                      kind="topic"
                      paused={paused}
                      scheduled={scheduled}
                      pending={pending}
                      onEdit={() => setRenaming(topic)}
                      onTogglePause={() => {
                        const patch = {
                          prompts: topicPrompts.map((prompt) => ({
                            id: prompt.id,
                            text: prompt.text,
                            paused: !paused,
                          })),
                        };
                        if (paused) onReview(patch);
                        else onReduce(patch);
                      }}
                      onArchive={() =>
                        setArchiving({
                          kind: "topic",
                          name: topic,
                          promptIds: topicPrompts.map((prompt) => prompt.id),
                        })
                      }
                    />
                  </div>
                </TableCell>
              </TableRow>
              {open &&
                shownPrompts.map((prompt) => (
                  <PromptInventoryRow
                    key={prompt.id}
                    projectId={projectId}
                    prompt={prompt}
                    engines={engines}
                    rows={rows}
                    loading={loading}
                    scheduled={scheduled}
                    pending={pending}
                    onOpen={() =>
                      void navigate({
                        to: "/p/$projectId/ai-visibility/prompts/$promptId",
                        params: { projectId, promptId: prompt.id },
                      })
                    }
                    onEdit={() => onEdit(prompt)}
                    onReduce={onReduce}
                    onReview={onReview}
                    onArchive={() =>
                      setArchiving({
                        kind: "prompt",
                        name: prompt.text,
                        promptIds: [prompt.id],
                      })
                    }
                  />
                ))}
            </TableBody>
          );
        })}
      </Table>
      {renaming && (
        <RenameTopicDialog
          topic={renaming}
          onClose={() => setRenaming(null)}
          onRename={(name) => {
            // A topic is the name its prompts share, so renaming moves them.
            onReduce({
              prompts: prompts
                .filter((prompt) => prompt.topic === renaming)
                .map((prompt) => ({
                  id: prompt.id,
                  text: prompt.text,
                  topic: name,
                })),
            });
            setRenaming(null);
          }}
        />
      )}
      {archiving && (
        <ConfirmDialog
          title={
            archiving.kind === "topic"
              ? t("aiVisibility.inventory.archiveTopicTitle")
              : t("aiVisibility.inventory.archivePromptTitle")
          }
          confirmLabel={t("aiVisibility.inventory.archiveConfirm")}
          destructive
          onConfirm={() => {
            onReduce({ archivePromptIds: archiving.promptIds });
            setArchiving(null);
          }}
          onClose={() => setArchiving(null)}
        >
          {t(
            archiving.kind === "topic"
              ? "aiVisibility.inventory.archiveTopicDescription"
              : "aiVisibility.inventory.archivePromptDescription",
            { name: archiving.name },
          )}
        </ConfirmDialog>
      )}
    </>
  );
}
