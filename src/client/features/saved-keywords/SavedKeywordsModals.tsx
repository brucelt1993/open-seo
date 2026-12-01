import { AlertCircle } from "lucide-react";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { pluralKey, useI18n } from "@/client/i18n";

export function RemoveSavedKeywordsError({ message }: { message: string }) {
  return (
    <Alert variant="destructive">
      <AlertCircle />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}

export function DeleteSavedKeywordsModal({
  selectedCount,
  isPending,
  onClose,
  onConfirm,
}: {
  selectedCount: number;
  isPending: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { t, formatNumber } = useI18n();
  const formattedCount = formatNumber(selectedCount);
  return (
    <ConfirmDialog
      title={t("savedKeywords.deleteModal.title")}
      confirmLabel={t(
        pluralKey(
          selectedCount,
          "savedKeywords.deleteModal.confirmOne",
          "savedKeywords.deleteModal.confirmOther",
        ),
        { count: formattedCount },
      )}
      destructive
      pending={isPending}
      onClose={onClose}
      onConfirm={onConfirm}
    >
      {t(
        pluralKey(
          selectedCount,
          "savedKeywords.deleteModal.bodyOne",
          "savedKeywords.deleteModal.bodyOther",
        ),
        { count: formattedCount },
      )}
    </ConfirmDialog>
  );
}
