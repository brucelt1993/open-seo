import { cn } from "cn";
import { useI18n } from "@/client/i18n";

/** Shown where a missing permission would otherwise leave a card or step empty. */
export function PermissionHint({
  action,
  className,
}: {
  action: string;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      {t("common.permissionHint", { action })}
    </p>
  );
}
