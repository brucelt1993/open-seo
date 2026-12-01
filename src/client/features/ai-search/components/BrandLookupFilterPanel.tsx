import { SegmentedToggle } from "@/client/components/SegmentedToggle";
import {
  DataTableFilterGroup,
  DataTableFilterPanel,
  DataTableRangeFilter,
} from "@/client/components/table/DataTableToolbar";
import { Input } from "@/client/components/ui/input";
import { useI18n } from "@/client/i18n";
import type { CitationTab } from "@/client/features/ai-search/brandLookupFilterTypes";
import { formatPlatformLabel } from "@/client/features/ai-search/platformLabels";
import type { BrandLookupFiltersState } from "@/client/features/ai-search/useBrandLookupFilters";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyForm = { Field: React.ComponentType<any> };

type StringField = {
  state: { value: string };
  handleChange: (v: string) => void;
};

function FilterTextInput({
  form,
  name,
  label,
  placeholder,
}: {
  form: AnyForm;
  name: string;
  label: string;
  placeholder: string;
}) {
  return (
    <DataTableFilterGroup label={label}>
      <form.Field name={name}>
        {(field: StringField) => (
          <Input
            className="h-7"
            aria-label={label}
            placeholder={placeholder}
            value={field.state.value}
            onChange={(event) => field.handleChange(event.target.value)}
          />
        )}
      </form.Field>
    </DataTableFilterGroup>
  );
}

function FilterRangeInputs({
  form,
  title,
  minName,
  maxName,
}: {
  form: AnyForm;
  title: string;
  minName: string;
  maxName: string;
}) {
  return (
    <form.Field name={minName}>
      {(minField: StringField) => (
        <form.Field name={maxName}>
          {(maxField: StringField) => (
            <DataTableRangeFilter
              label={title}
              min={{
                value: minField.state.value,
                onChange: (event) => minField.handleChange(event.target.value),
              }}
              max={{
                value: maxField.state.value,
                onChange: (event) => maxField.handleChange(event.target.value),
              }}
            />
          )}
        </form.Field>
      )}
    </form.Field>
  );
}

function PlatformToggle({ form }: { form: AnyForm }) {
  const { t } = useI18n();
  const platformItems = [
    {
      value: "all",
      icon: null,
      label: t("aiSearch.brandLookup.filters.allPlatforms"),
    },
    { value: "chat_gpt", icon: null, label: formatPlatformLabel("chat_gpt") },
    { value: "google", icon: null, label: formatPlatformLabel("google") },
  ];
  return (
    <DataTableFilterGroup label={t("aiSearch.brandLookup.stats.platform")}>
      <form.Field name="platform">
        {(field: StringField) => (
          <SegmentedToggle
            showLabels
            items={platformItems}
            // The stored value for "All" is the empty string.
            value={field.state.value || "all"}
            onChange={(value) =>
              field.handleChange(value === "all" ? "" : value)
            }
          />
        )}
      </form.Field>
    </DataTableFilterGroup>
  );
}

function TopPagesFilters({
  form,
}: {
  form: BrandLookupFiltersState["pages"]["form"];
}) {
  const { t } = useI18n();
  return (
    <>
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <FilterTextInput
          form={form}
          name="include"
          label={t("aiSearch.brandLookup.filters.includeTerms")}
          placeholder={t(
            "aiSearch.brandLookup.filters.pagesIncludePlaceholder",
          )}
        />
        <FilterTextInput
          form={form}
          name="exclude"
          label={t("aiSearch.brandLookup.filters.excludeTerms")}
          placeholder={t(
            "aiSearch.brandLookup.filters.pagesExcludePlaceholder",
          )}
        />
      </div>

      <div className="flex flex-wrap items-stretch gap-2">
        <PlatformToggle form={form} />
        <div className="min-w-[220px]">
          <FilterRangeInputs
            form={form}
            title={t("aiSearch.brandLookup.filters.sourceMentions")}
            minName="minMentions"
            maxName="maxMentions"
          />
        </div>
      </div>
    </>
  );
}

function QueriesFilters({
  form,
}: {
  form: BrandLookupFiltersState["queries"]["form"];
}) {
  const { t } = useI18n();
  return (
    <>
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
        <FilterTextInput
          form={form}
          name="include"
          label={t("aiSearch.brandLookup.filters.includeTerms")}
          placeholder={t(
            "aiSearch.brandLookup.filters.queriesIncludePlaceholder",
          )}
        />
        <FilterTextInput
          form={form}
          name="exclude"
          label={t("aiSearch.brandLookup.filters.excludeTerms")}
          placeholder={t(
            "aiSearch.brandLookup.filters.queriesExcludePlaceholder",
          )}
        />
      </div>

      <div className="flex flex-wrap items-stretch gap-2">
        <PlatformToggle form={form} />
        <div className="min-w-[220px]">
          <FilterRangeInputs
            form={form}
            title={t("aiSearch.brandLookup.stats.aiSearchVolume")}
            minName="minVolume"
            maxName="maxVolume"
          />
        </div>
      </div>
    </>
  );
}

export function BrandLookupFilterPanel({
  activeTab,
  filters,
}: {
  activeTab: CitationTab;
  filters: BrandLookupFiltersState;
}) {
  const current = filters[activeTab];

  return (
    <DataTableFilterPanel
      activeCount={current.activeFilterCount}
      onReset={current.reset}
    >
      {activeTab === "pages" ? (
        <TopPagesFilters form={filters.pages.form} />
      ) : (
        <QueriesFilters form={filters.queries.form} />
      )}
    </DataTableFilterPanel>
  );
}
