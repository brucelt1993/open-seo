import { Archive, Pause, Pencil, Play } from "lucide-react";
import { RowActionsMenu } from "@/client/components/RowActionsMenu";
import { DropdownMenuItem } from "@/client/components/ui/dropdown-menu";
import { useI18n } from "@/client/i18n";

/** The dots menu of a prompt or topic row in the tracked prompts table. */
export function PromptActionsMenu({
  label,
  kind,
  paused,
  scheduled,
  pending,
  onEdit,
  onTogglePause,
  onArchive,
}: {
  label: string;
  kind: "prompt" | "topic";
  paused: boolean;
  /** Pausing only skips scheduled runs, so it needs a schedule. */
  scheduled: boolean;
  pending: boolean;
  onEdit?: () => void;
  onTogglePause: () => void;
  onArchive: () => void;
}) {
  const { t } = useI18n();
  return (
    <RowActionsMenu label={label}>
      {onEdit && (
        <DropdownMenuItem onClick={onEdit}>
          <Pencil />
          {kind === "topic"
            ? t("aiVisibility.actions.renameTopic")
            : t("aiVisibility.actions.editPrompt")}
        </DropdownMenuItem>
      )}
      <DropdownMenuItem
        disabled={pending || (!paused && !scheduled)}
        onClick={onTogglePause}
      >
        {paused ? <Play /> : <Pause />}
        {kind === "topic"
          ? paused
            ? t("aiVisibility.actions.resumeTopic")
            : t("aiVisibility.actions.pauseTopic")
          : paused
            ? t("aiVisibility.actions.resumePrompt")
            : t("aiVisibility.actions.pausePrompt")}
      </DropdownMenuItem>
      <DropdownMenuItem
        variant="destructive"
        disabled={pending}
        onClick={onArchive}
      >
        <Archive />
        {kind === "topic"
          ? t("aiVisibility.actions.archiveTopic")
          : t("aiVisibility.actions.archivePrompt")}
      </DropdownMenuItem>
    </RowActionsMenu>
  );
}
