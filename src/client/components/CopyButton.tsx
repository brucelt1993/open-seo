import type { ComponentProps } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { useCopy } from "@/client/hooks/useCopy";
import { useI18n } from "@/client/i18n";

type ButtonProps = ComponentProps<typeof Button>;

/**
 * A Button that copies `value`. An `icon*` size shows only the icon and uses
 * `label` as the accessible name.
 */
export function CopyButton({
  value,
  successMessage,
  label,
  onCopy,
  variant = "outline",
  size = "xs",
  className,
}: {
  value: string;
  successMessage: string;
  label?: string;
  onCopy?: () => void;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  className?: string;
}) {
  const { t } = useI18n();
  const { copied, copy } = useCopy();
  const resolvedLabel = label ?? t("common.actions.copy");
  const iconOnly = size?.startsWith("icon") ?? false;
  const Icon = copied ? Check : Copy;

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      aria-label={iconOnly ? resolvedLabel : undefined}
      onClick={() => {
        void copy(value, successMessage).then((ok) => {
          if (ok) onCopy?.();
        });
      }}
    >
      <Icon
        data-icon={iconOnly ? undefined : "inline-start"}
        className={copied && variant !== "default" ? "text-success" : undefined}
        aria-hidden
      />
      {iconOnly ? null : copied ? t("common.actions.copied") : resolvedLabel}
    </Button>
  );
}
