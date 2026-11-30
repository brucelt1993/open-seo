import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/client/components/ui/combobox";
import { type AppLocale, useI18n } from "@/client/i18n";
import { LOCATION_OPTIONS } from "@/shared/keyword-locations";

type LocationOption = (typeof LOCATION_OPTIONS)[number];

export function getCountryOptionLabel(
  option: Pick<LocationOption, "label" | "shortLabel">,
  locale: AppLocale,
  formatCountryName: (countryCode: string) => string,
): string {
  if (locale === "en") return option.label;
  return formatCountryName(
    option.shortLabel === "UK" ? "GB" : option.shortLabel,
  );
}

/** A searchable country picker. `value` is a DataForSEO location code. */
export function CountryCombobox({
  id,
  value,
  onChange,
  options = LOCATION_OPTIONS,
}: {
  id?: string;
  value: number;
  onChange: (locationCode: number) => void;
  /** Defaults to the full country list. */
  options?: readonly LocationOption[];
}) {
  const { locale, t, formatCountryName } = useI18n();
  const getLabel = (option: LocationOption) =>
    getCountryOptionLabel(option, locale, formatCountryName);

  // Matches the start of the English name/words (so "uni" finds United States,
  // not Tunisia) and also matches localized names when viewing Chinese.
  const matchesCountry = (option: LocationOption, query: string) => {
    const needle = query.trim().toLowerCase();
    const label = option.label.toLowerCase();
    if (
      label.startsWith(needle) ||
      label.split(/[\s-]+/).some((word) => word.startsWith(needle)) ||
      option.shortLabel.toLowerCase().startsWith(needle)
    ) {
      return true;
    }
    if (locale !== "en") {
      return getLabel(option).toLowerCase().includes(needle);
    }
    return false;
  };

  const country = options.find((option) => option.code === value) ?? null;

  return (
    <Combobox
      items={options}
      value={country}
      itemToStringLabel={getLabel}
      autoHighlight
      filter={matchesCountry}
      onValueChange={(option) => {
        if (option) onChange(option.code);
      }}
    >
      <ComboboxInput
        id={id}
        className="w-full"
        placeholder={t("common.country.searchPlaceholder")}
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
