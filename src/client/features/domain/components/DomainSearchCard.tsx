import { useMemo, type FormEvent } from "react";
import { useStore } from "@tanstack/react-form";
import { getFieldError } from "@/client/lib/forms";
import type { DomainOverviewControlsForm } from "@/client/features/domain/DomainOverviewPage";
import { toSortMode } from "@/client/features/domain/utils";
import type { DomainSortMode } from "@/client/features/domain/types";
import { LABS_LOCATION_OPTIONS } from "@/client/features/keywords/locations";
import { useI18n } from "@/client/i18n";
import { LocationSelect } from "@/client/components/LocationSelect";
import { ResearchScopeSelect } from "@/client/components/ResearchScopeSelect";
import { SearchCard, SearchInput } from "@/client/components/SearchCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import type { ResearchScope } from "@/shared/researchScope";

type Props = {
  controlsForm: DomainOverviewControlsForm;
  isLoading: boolean;
  onSubmit: (event: FormEvent) => void;
  onDomainChange: (domain: string) => void;
  onScopeChange: (scope: ResearchScope) => void;
  onSortChange: (sort: DomainSortMode) => void;
  onLocationChange: (locationCode: number) => void;
};

export function DomainSearchCard({
  controlsForm,
  isLoading,
  onSubmit,
  onDomainChange,
  onScopeChange,
  onSortChange,
  onLocationChange,
}: Props) {
  const { t } = useI18n();
  const sortItems = useMemo<{ value: DomainSortMode; label: string }[]>(
    () => [
      { value: "rank", label: t("domain.search.sort.rank") },
      { value: "traffic", label: t("domain.search.sort.traffic") },
      { value: "volume", label: t("domain.search.sort.volume") },
      { value: "score", label: t("domain.search.sort.score") },
      { value: "cpc", label: t("domain.search.sort.cpc") },
    ],
    [t],
  );
  const domainError = useStore(controlsForm.store, (state) =>
    getFieldError(state.fieldMeta.domain?.errors ?? []),
  );

  return (
    <SearchCard
      onSubmit={onSubmit}
      pending={isLoading}
      error={domainError}
      errorId="domain-input-error"
    >
      <controlsForm.Field name="domain">
        {(field) => (
          <SearchInput
            placeholder={t("domain.search.placeholder")}
            aria-label={t("domain.search.ariaLabel")}
            value={field.state.value}
            onChange={(event) => {
              field.handleChange(event.target.value);
              onDomainChange(event.target.value);
            }}
            aria-invalid={domainError ? true : undefined}
            aria-describedby={domainError ? "domain-input-error" : undefined}
          />
        )}
      </controlsForm.Field>

      <controlsForm.Field name="scope">
        {(field) => (
          <ResearchScopeSelect
            value={field.state.value}
            className="w-full lg:w-40"
            onChange={(scope) => {
              field.handleChange(scope);
              onScopeChange(scope);
            }}
          />
        )}
      </controlsForm.Field>

      <controlsForm.Field name="locationCode">
        {(field) => (
          <LocationSelect
            value={field.state.value}
            options={LABS_LOCATION_OPTIONS}
            className="w-full lg:w-44 lg:shrink-0"
            onChange={(code) => {
              field.handleChange(code);
              onLocationChange(code);
            }}
          />
        )}
      </controlsForm.Field>

      <controlsForm.Field name="sort">
        {(field) => (
          <Select
            items={sortItems}
            value={field.state.value}
            onValueChange={(value) => {
              const next = toSortMode(value ?? "") ?? "traffic";
              field.handleChange(next);
              onSortChange(next);
            }}
          >
            <SelectTrigger
              aria-label={t("domain.search.sortAriaLabel")}
              className="w-full shrink-0 lg:w-36"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </controlsForm.Field>
    </SearchCard>
  );
}
