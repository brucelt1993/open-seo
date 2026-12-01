import type { ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { SegmentedToggle } from "@/client/components/SegmentedToggle";
import {
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/client/components/ui/dropdown-menu";
import { useI18n } from "@/client/i18n";
import { type ThemePreference, useThemePreference } from "@/client/lib/theme";

const THEME_ITEMS: {
  value: ThemePreference;
  labelKey: "common.theme.system" | "common.theme.light" | "common.theme.dark";
  icon: ReactNode;
}[] = [
  { value: "system", labelKey: "common.theme.system", icon: <Monitor /> },
  { value: "light", labelKey: "common.theme.light", icon: <Sun /> },
  { value: "dark", labelKey: "common.theme.dark", icon: <Moon /> },
];

/** System / Light / Dark segmented radio, shared by Settings and account menus. */
export function ThemePreferenceRadio() {
  const { t } = useI18n();
  const { themePreference, setThemePreference } = useThemePreference();

  return (
    <SegmentedToggle
      items={THEME_ITEMS.map(({ value, labelKey, icon }) => ({
        value,
        label: t(labelKey),
        icon,
      }))}
      value={themePreference}
      onChange={setThemePreference}
    />
  );
}

export function ThemePreferenceDropdownItems() {
  const { t } = useI18n();
  const { themePreference, setThemePreference } = useThemePreference();

  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>{t("common.theme.label")}</DropdownMenuLabel>
      <DropdownMenuRadioGroup
        value={themePreference}
        onValueChange={(value) => {
          const option = THEME_ITEMS.find((item) => item.value === value);
          if (option) setThemePreference(option.value);
        }}
      >
        {THEME_ITEMS.map(({ value, labelKey, icon }) => (
          <DropdownMenuRadioItem key={value} value={value}>
            {icon} {t(labelKey)}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenuGroup>
  );
}
