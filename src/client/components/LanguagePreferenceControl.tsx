import { useState } from "react";
import { Globe } from "lucide-react";
import { cn } from "cn";
import { SegmentedToggle } from "@/client/components/SegmentedToggle";
import { Button } from "@/client/components/ui/button";
import {
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/client/components/ui/dropdown-menu";
import { type AppLocale, useI18n } from "@/client/i18n";

/** English / 中文 segmented radio, shared by Settings and account menus. */
export function LanguagePreferenceRadio() {
  const { locale, setLocale, t } = useI18n();
  const [switching, setSwitching] = useState(false);

  const items: { value: AppLocale; icon: null; label: string }[] = [
    { value: "en", icon: null, label: t("common.language.english") },
    { value: "zh-CN", icon: null, label: t("common.language.chinese") },
  ];

  const handleChange = (next: AppLocale) => {
    if (next === locale || switching) return;
    setSwitching(true);
    void setLocale(next).finally(() => {
      setSwitching(false);
    });
  };

  return (
    <SegmentedToggle
      showLabels
      items={items}
      value={locale}
      disabled={switching}
      onChange={handleChange}
    />
  );
}

/**
 * Compact one-click toggle button between English and 中文, for surfaces
 * without an account menu (non-account auth modes in Sidebar and AuthPageShell).
 */
export function LanguageCompactToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const [switching, setSwitching] = useState(false);
  const nextLocale: AppLocale = locale === "en" ? "zh-CN" : "en";
  const nextLanguageLabel = t(
    nextLocale === "zh-CN"
      ? "common.language.chinese"
      : "common.language.english",
  );
  const shortLabel = t(
    nextLocale === "zh-CN"
      ? "common.language.shortChinese"
      : "common.language.shortEnglish",
  );
  const switchLabel = t("common.language.switchTo", {
    language: nextLanguageLabel,
  });

  const handleToggle = () => {
    if (switching) return;
    setSwitching(true);
    void setLocale(nextLocale).finally(() => {
      setSwitching(false);
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={switching}
      onClick={handleToggle}
      aria-label={switchLabel}
      title={switchLabel}
      className={cn(
        "gap-1.5 text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <Globe className="size-3.5" aria-hidden />
      <span>{shortLabel}</span>
    </Button>
  );
}

export function LanguagePreferenceDropdownItems() {
  const { locale, setLocale, t } = useI18n();
  const options: { value: AppLocale; label: string }[] = [
    { value: "en", label: t("common.language.english") },
    { value: "zh-CN", label: t("common.language.chinese") },
  ];

  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>{t("common.language.label")}</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={locale}
        onValueChange={(value) => {
          const option = options.find((item) => item.value === value);
          if (option) {
            void setLocale(option.value);
          }
        }}
      >
        {options.map(({ value, label }) => (
          <DropdownMenuRadioItem key={value} value={value}>
            <Globe /> {label}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenuGroup>
  );
}
