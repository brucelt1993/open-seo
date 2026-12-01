import { Button } from "@/client/components/ui/button";
import { useI18n } from "@/client/i18n";

/** The Cancel and submit buttons at the end of a form. */
export function FormActions({
  pending,
  disabled = false,
  onCancel,
  size = "default",
}: {
  pending: boolean;
  disabled?: boolean;
  onCancel: () => void;
  size?: "xs" | "sm" | "default";
}) {
  const { t } = useI18n();
  return (
    <div className="flex justify-end gap-2">
      <Button
        type="button"
        variant="ghost"
        size={size}
        onClick={onCancel}
        disabled={pending}
      >
        {t("common.actions.cancel")}
      </Button>
      <Button type="submit" size={size} disabled={disabled} pending={pending}>
        {t("common.actions.save")}
      </Button>
    </div>
  );
}
