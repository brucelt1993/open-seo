import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { useI18n } from "@/client/i18n/core";

enum DateRange {
  Custom = "custom",
  Last7Days = "last_7_days",
  Last28Days = "last_28_days",
  Last3Months = "last_3_months",
  Last6Months = "last_6_months",
  Last12Months = "last_12_months",
  Last16Months = "last_16_months",
}

export function SearchConsoleDateRange({
  input,
  disabled,
  onChange,
}: {
  input: Record<string, unknown>;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const { t } = useI18n();
  const labels: Record<DateRange, string> = {
    [DateRange.Custom]: t("widgets.searchConsole.dateRange.custom"),
    [DateRange.Last7Days]: t("widgets.searchConsole.dateRange.last7Days"),
    [DateRange.Last28Days]: t("widgets.searchConsole.dateRange.last28Days"),
    [DateRange.Last3Months]: t("widgets.searchConsole.dateRange.last3Months"),
    [DateRange.Last6Months]: t("widgets.searchConsole.dateRange.last6Months"),
    [DateRange.Last12Months]: t("widgets.searchConsole.dateRange.last12Months"),
    [DateRange.Last16Months]: t("widgets.searchConsole.dateRange.last16Months"),
  };

  return (
    <Select
      items={labels}
      value={
        input.startDate && input.endDate
          ? DateRange.Custom
          : typeof input.dateRange === "string"
            ? input.dateRange
            : DateRange.Last28Days
      }
      disabled={disabled}
      onValueChange={(value) => {
        if (value != null) onChange(value);
      }}
    >
      <SelectTrigger
        aria-label={t("widgets.searchConsole.dateRange.ariaLabel")}
        className="w-44 bg-card pr-3"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.values(DateRange).map((value) => (
          <SelectItem
            key={value}
            value={value}
            disabled={value === DateRange.Custom}
          >
            {labels[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
