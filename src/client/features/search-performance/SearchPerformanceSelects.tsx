import { useMemo } from "react";
import { tSync, useI18n } from "@/client/i18n";
import {
  SEARCH_PERFORMANCE_RANGES,
  type SearchPerformanceDateRange,
} from "@/types/schemas/search-performance";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";

const DATE_RANGE_KEYS = {
  last_7_days: "searchPerformance.dateRange.last7Days",
  last_28_days: "searchPerformance.dateRange.last28Days",
  last_3_months: "searchPerformance.dateRange.last3Months",
} as const satisfies Record<SearchPerformanceDateRange, string>;

export function getDateRangeLabel(
  range: SearchPerformanceDateRange,
  t: typeof tSync = tSync,
): string {
  return t(DATE_RANGE_KEYS[range]);
}

function isDateRange(value: string): value is SearchPerformanceDateRange {
  return SEARCH_PERFORMANCE_RANGES.some((option) => option === value);
}

export function DateRangeSelect({
  value,
  onChange,
  triggerClassName,
}: {
  value: SearchPerformanceDateRange;
  onChange: (value: SearchPerformanceDateRange) => void;
  triggerClassName?: string;
}) {
  const { t } = useI18n();
  const rangeOptions = useMemo(
    () =>
      SEARCH_PERFORMANCE_RANGES.map((range) => ({
        value: range,
        label: getDateRangeLabel(range, t),
      })),
    [t],
  );
  return (
    <Select
      items={rangeOptions}
      value={value}
      onValueChange={(next) => {
        if (next != null && isDateRange(next)) onChange(next);
      }}
    >
      <SelectTrigger
        size="sm"
        className={triggerClassName}
        aria-label={t("searchPerformance.dateRange.ariaLabel")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {rangeOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
