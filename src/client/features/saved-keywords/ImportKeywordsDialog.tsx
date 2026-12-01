import { useId, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/client/components/ui/button";
import { Checkbox } from "@/client/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { Textarea } from "@/client/components/ui/textarea";
import { pluralKey, useI18n } from "@/client/i18n";
import {
  refreshSavedKeywordMetrics,
  saveKeywords,
} from "@/serverFunctions/keywords";

/** saveKeywords takes at most this many keywords per call. */
const SAVE_CHUNK_SIZE = 500;

/** "Import keywords" button and dialog for the Saved Keywords page. */
export function ImportKeywordsButton({ projectId }: { projectId: string }) {
  const { t, formatNumber } = useI18n();
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const importMutation = useMutation({
    mutationFn: async (input: {
      keywords: string[];
      tag: string | null;
      fetchStats: boolean;
    }) => {
      const savedKeywordIds: string[] = [];
      for (let i = 0; i < input.keywords.length; i += SAVE_CHUNK_SIZE) {
        const result = await saveKeywords({
          data: {
            projectId,
            keywords: input.keywords.slice(i, i + SAVE_CHUNK_SIZE),
            tags: input.tag ? [input.tag] : undefined,
          },
        });
        savedKeywordIds.push(...result.savedKeywordIds);
      }
      if (input.fetchStats && savedKeywordIds.length > 0) {
        await refreshSavedKeywordMetrics({
          data: { projectId, savedKeywordIds },
        });
      }
      return savedKeywordIds.length;
    },
    onSuccess: (count) => {
      setOpen(false);
      toast.success(
        t(
          pluralKey(
            count,
            "savedKeywords.import.successOne",
            "savedKeywords.import.successOther",
          ),
          { count: formatNumber(count) },
        ),
      );
    },
    // Saved chunks stay saved when a later step fails, so refresh either way.
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ["savedKeywords", projectId] }),
  });

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Upload data-icon="inline-start" />
        {t("savedKeywords.import.button")}
      </Button>
      {open ? (
        <ImportKeywordsDialog
          isPending={importMutation.isPending}
          onClose={() => setOpen(false)}
          onImport={(input) => importMutation.mutate(input)}
        />
      ) : null}
    </>
  );
}

/** Most keywords one import takes; stats for them are fetched in one call. */
const MAX_IMPORT_KEYWORDS = 2000;

/**
 * One keyword per line. A pasted CSV keeps its first column, and a header
 * named "keyword" is skipped.
 */
function parseKeywordList(text: string): string[] {
  const seen = new Set<string>();
  const keywords: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const keyword = (line.split(/[,\t]/)[0] ?? "")
      .trim()
      .replace(/^"(.*)"$/, "$1")
      .trim();
    const key = keyword.toLocaleLowerCase();
    if (!keyword || key === "keyword" || key === "keywords" || seen.has(key))
      continue;
    seen.add(key);
    keywords.push(keyword);
  }
  return keywords;
}

function ImportKeywordsDialog({
  isPending,
  onClose,
  onImport,
}: {
  isPending: boolean;
  onClose: () => void;
  onImport: (input: {
    keywords: string[];
    tag: string | null;
    fetchStats: boolean;
  }) => void;
}) {
  const { t, formatNumber } = useI18n();
  const [text, setText] = useState("");
  const [tag, setTag] = useState("");
  const [fetchStats, setFetchStats] = useState(true);
  const listId = useId();
  const tagId = useId();
  const statsId = useId();

  const keywords = parseKeywordList(text);
  const tooMany = keywords.length > MAX_IMPORT_KEYWORDS;
  const canImport = !isPending && keywords.length > 0 && !tooMany;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("savedKeywords.import.dialogTitle")}</DialogTitle>
          <DialogDescription>
            {t("savedKeywords.import.dialogDescription")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor={listId}>
              {t("savedKeywords.import.keywordsLabel")}
            </Label>
            <Textarea
              id={listId}
              rows={8}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder={t("savedKeywords.import.keywordsPlaceholder")}
            />
            <p
              className={
                tooMany
                  ? "text-xs text-destructive"
                  : "text-xs text-muted-foreground"
              }
            >
              {tooMany
                ? t("savedKeywords.import.tooMany", {
                    count: formatNumber(keywords.length),
                    max: formatNumber(MAX_IMPORT_KEYWORDS),
                  })
                : t(
                    pluralKey(
                      keywords.length,
                      "savedKeywords.import.readyOne",
                      "savedKeywords.import.readyOther",
                    ),
                    { count: formatNumber(keywords.length) },
                  )}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={tagId}>{t("savedKeywords.import.tagLabel")}</Label>
            <Input
              id={tagId}
              value={tag}
              maxLength={64}
              onChange={(event) => setTag(event.target.value)}
              placeholder={t("savedKeywords.import.tagPlaceholder")}
            />
          </div>

          <div className="flex items-start gap-2">
            <Checkbox
              id={statsId}
              checked={fetchStats}
              onCheckedChange={(checked) => setFetchStats(checked)}
            />
            <Label htmlFor={statsId} className="font-normal leading-snug">
              {t("savedKeywords.import.fetchStatsLabel")}
            </Label>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            {t("common.actions.cancel")}
          </Button>
          <Button
            disabled={!canImport}
            onClick={() =>
              onImport({ keywords, tag: tag.trim() || null, fetchStats })
            }
          >
            {isPending
              ? t("savedKeywords.import.importing")
              : t("savedKeywords.import.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
