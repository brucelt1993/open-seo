import { useMemo } from "react";
import { Search } from "lucide-react";
import { getCountryOptionLabel } from "@/client/components/CountryCombobox";
import { CountryFlag } from "@/client/components/CountryFlag";
import { Button } from "@/client/components/ui/button";
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/client/components/ui/combobox";
import { InputGroupAddon } from "@/client/components/ui/input-group";
import { useI18n } from "@/client/i18n";
import { LOCATION_OPTIONS } from "@/shared/keyword-locations";

type LocationOption = (typeof LOCATION_OPTIONS)[number];
type LocationGroup = { value: string; items: LocationOption[] };

type Props = {
  value: number;
  onChange: (locationCode: number) => void;
  /** Defaults to the full country list. Pass a subset (e.g. Labs-only). */
  options?: readonly LocationOption[];
  /** Width utilities for the field. Defaults to full width. */
  className?: string;
};

// The ten countries with the most projects.
const POPULAR_LOCATION_CODES = new Set([
  2036, 2076, 2124, 2250, 2276, 2356, 2528, 2724, 2826, 2840,
]);

function useLocationOptionMatcher() {
  const { locale, t, formatCountryName } = useI18n();
  const getLabel = (option: LocationOption) =>
    getCountryOptionLabel(option, locale, formatCountryName);
  const matches = (option: LocationOption, query: string): boolean => {
    const needle = query.trim().toLowerCase();
    if (!needle) return true;
    return (
      option.label.toLowerCase().includes(needle) ||
      option.shortLabel.toLowerCase().includes(needle) ||
      getLabel(option).toLowerCase().includes(needle)
    );
  };
  return { t, getLabel, matches };
}

/** Searchable country picker: type to filter the country list. */
export function LocationSelect({
  value,
  onChange,
  options = LOCATION_OPTIONS,
  className = "w-full",
}: Props) {
  const { t, getLabel, matches } = useLocationOptionMatcher();
  const selected = options.find((option) => option.code === value) ?? null;

  return (
    <Combobox
      items={options}
      value={selected}
      itemToStringLabel={getLabel}
      autoHighlight
      filter={matches}
      onValueChange={(option) => {
        if (option) onChange(option.code);
      }}
    >
      <ComboboxInput
        className={className}
        placeholder={t("common.country.selectPlaceholder")}
        aria-label={t("common.country.ariaLabel")}
      />
      <ComboboxContent>
        <ComboboxEmpty>{t("common.country.noMatches")}</ComboboxEmpty>
        <ComboboxList>
          {(option: LocationOption) => (
            <ComboboxItem key={option.code} value={option}>
              {getLabel(option)}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function groupLocationOptions(
  selected: LocationOption | null,
  popularLabel: string,
  allCountriesLabel: string,
) {
  const rest = LOCATION_OPTIONS.filter((option) => option !== selected);
  const groups: LocationGroup[] = [
    // The selected country needs no heading: it sits first with its check.
    { value: "", items: selected ? [selected] : [] },
    {
      value: popularLabel,
      items: rest.filter((option) => POPULAR_LOCATION_CODES.has(option.code)),
    },
    {
      value: allCountriesLabel,
      items: rest.filter((option) => !POPULAR_LOCATION_CODES.has(option.code)),
    },
  ];
  return groups.filter((group) => group.items.length > 0);
}

/** `LocationSelect` as a compact button, with its search inside the list. */
export function LocationChipSelect({
  value,
  onChange,
}: Pick<Props, "value" | "onChange">) {
  const { t, getLabel, matches } = useLocationOptionMatcher();
  const selected =
    LOCATION_OPTIONS.find((option) => option.code === value) ?? null;
  const popularLabel = t("common.country.popular");
  const allCountriesLabel = t("common.country.all");
  const groups = useMemo(
    () => groupLocationOptions(selected, popularLabel, allCountriesLabel),
    [selected, popularLabel, allCountriesLabel],
  );
  const label = selected
    ? getLabel(selected)
    : t("common.country.selectPlaceholder");

  return (
    <Combobox
      items={groups}
      value={selected}
      itemToStringLabel={getLabel}
      autoHighlight
      filter={matches}
      onValueChange={(option: LocationOption | null) => {
        if (option) onChange(option.code);
      }}
    >
      <ComboboxTrigger
        aria-label={t("common.country.chipAriaLabel", { country: label })}
        render={<Button variant="outline" className="font-normal" />}
      >
        <CountryFlag locationCode={value} />
        {label}
      </ComboboxTrigger>
      <ComboboxContent className="w-64">
        <ComboboxInput
          showTrigger={false}
          placeholder={t("common.actions.search")}
          aria-label={t("common.country.searchPlaceholder")}
        >
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
        </ComboboxInput>
        <ComboboxEmpty>{t("common.country.noMatches")}</ComboboxEmpty>
        <ComboboxList>
          {(group: LocationGroup) => (
            <ComboboxGroup key={group.value} items={group.items}>
              {group.value ? (
                <ComboboxLabel>{group.value}</ComboboxLabel>
              ) : null}
              <ComboboxCollection>
                {(option: LocationOption) => (
                  <ComboboxItem key={option.code} value={option}>
                    <CountryFlag locationCode={option.code} />
                    {getLabel(option)}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}
