import { useMemo, type FormEvent } from "react";
import { cn } from "cn";
import { Info } from "lucide-react";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/client/components/ui/tooltip";
import { sort } from "remeda";
import { Button } from "@/client/components/ui/button";
import { Card, CardContent } from "@/client/components/ui/card";
import { Checkbox } from "@/client/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/client/components/ui/field";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/client/components/ui/combobox";
import {
  WEB_SEARCH_COUNTRY_CODES,
  ignoresWebSearchCountry,
  supportsWebSearchCountry,
} from "@/shared/prompt-search-countries";
import { Textarea } from "@/client/components/ui/textarea";
import { pluralKey, useI18n, type tSync } from "@/client/i18n";
import { formatModelLabel } from "@/shared/prompt-explorer-labels";
import {
  PROMPT_EXPLORER_MAX_PROMPT_LENGTH,
  PROMPT_EXPLORER_MODELS,
  type PromptExplorerModel,
  type WebSearchCountrySelection,
} from "@/types/schemas/ai-search";

type FormValues = {
  prompt: string;
  highlightBrand: string;
  models: PromptExplorerModel[];
  webSearch: boolean;
  webSearchCountryCode: WebSearchCountrySelection;
};

type Props = {
  form: FormValues;
  onPromptChange: (value: string) => void;
  onHighlightBrandChange: (value: string) => void;
  onModelsChange: (value: PromptExplorerModel[]) => void;
  onWebSearchChange: (value: boolean) => void;
  onCountryChange: (value: WebSearchCountrySelection) => void;
  onSubmit: (event: FormEvent) => void;
  validationError: string | null;
};

type CountryOptionItem = {
  value: WebSearchCountrySelection;
  label: string;
};

function getCountryNote(
  model: PromptExplorerModel,
  form: FormValues,
  t: typeof tSync,
) {
  if (!form.webSearch || form.webSearchCountryCode === "default") return null;
  const label = formatModelLabel(model);
  if (ignoresWebSearchCountry(model)) {
    return t("aiSearch.promptExplorer.form.modelCannotSpecifyCountry", {
      model: label,
    });
  }
  if (supportsWebSearchCountry(model, form.webSearchCountryCode)) return null;
  return t("aiSearch.promptExplorer.form.modelCannotSpecifyThisCountry", {
    model: label,
  });
}

export function PromptExplorerForm({
  form,
  onPromptChange,
  onHighlightBrandChange,
  onModelsChange,
  onWebSearchChange,
  onCountryChange,
  onSubmit,
  validationError,
}: Props) {
  const { t, locale, formatCountryName, formatNumber } = useI18n();

  const allCountryItems = useMemo<CountryOptionItem[]>(() => {
    const collator = new Intl.Collator(locale);
    return [
      {
        value: "default",
        label: t("aiSearch.promptExplorer.form.noCountryPreference"),
      },
      ...sort(
        WEB_SEARCH_COUNTRY_CODES.map((code) => ({
          value: code,
          label: formatCountryName(code),
        })),
        (a, b) => collator.compare(a.label, b.label),
      ),
    ];
  }, [formatCountryName, locale, t]);

  const toggleModel = (model: PromptExplorerModel) => {
    if (form.models.includes(model)) {
      onModelsChange(form.models.filter((m) => m !== model));
    } else {
      onModelsChange([...form.models, model]);
    }
  };

  const countryItems = allCountryItems.filter(
    (item) =>
      item.value === "default" ||
      item.value === form.webSearchCountryCode ||
      form.models.some((model) => supportsWebSearchCountry(model, item.value)),
  );
  // Every model, not only selected ones: a model that becomes selectable only
  // after a country change must not be checkable while it would be skipped.
  const unsupportedModels =
    form.webSearch && form.webSearchCountryCode !== "default"
      ? PROMPT_EXPLORER_MODELS.filter(
          (model) =>
            !ignoresWebSearchCountry(model) &&
            !supportsWebSearchCountry(model, form.webSearchCountryCode),
        )
      : [];
  const supportedModels = form.models.filter(
    (model) => !unsupportedModels.includes(model),
  );

  const promptCharCount = form.prompt.length;
  const promptOverLimit = promptCharCount > PROMPT_EXPLORER_MAX_PROMPT_LENGTH;

  return (
    <Card>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          <Field>
            <FieldLabel htmlFor="prompt-explorer-prompt">
              {t("aiSearch.promptExplorer.form.promptLabel")}
            </FieldLabel>
            <Textarea
              id="prompt-explorer-prompt"
              className="resize-none"
              rows={3}
              value={form.prompt}
              maxLength={PROMPT_EXPLORER_MAX_PROMPT_LENGTH + 50}
              onChange={(event) => onPromptChange(event.target.value)}
              aria-invalid={promptOverLimit ? true : undefined}
              autoFocus
            />
            <FieldDescription className="flex items-center justify-between">
              <span>{t("aiSearch.promptExplorer.form.promptHint")}</span>
              <span
                className={cn(
                  "tabular-nums",
                  promptOverLimit && "font-medium text-destructive",
                )}
              >
                {formatNumber(promptCharCount)}/
                {formatNumber(PROMPT_EXPLORER_MAX_PROMPT_LENGTH)}
              </span>
            </FieldDescription>
          </Field>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="prompt-explorer-brand">
                {t("aiSearch.promptExplorer.form.highlightBrandLabel")}
              </FieldLabel>
              <Input
                id="prompt-explorer-brand"
                value={form.highlightBrand}
                onChange={(event) => onHighlightBrandChange(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <FieldDescription>
                {t("aiSearch.promptExplorer.form.highlightBrandHint")}
              </FieldDescription>
            </Field>

            <FieldSet className="gap-0">
              <FieldLegend variant="label" className="mb-2">
                {t("aiSearch.promptExplorer.form.modelsLabel")}
              </FieldLegend>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1.5">
                {PROMPT_EXPLORER_MODELS.map((model) => {
                  const unsupported = unsupportedModels.includes(model);
                  const countryNote = getCountryNote(model, form, t);
                  return (
                    <div key={model} className="flex items-center gap-1.5">
                      <Label
                        className={cn(
                          "font-normal",
                          unsupported &&
                            "cursor-not-allowed text-muted-foreground",
                        )}
                      >
                        <Checkbox
                          checked={form.models.includes(model) && !unsupported}
                          disabled={unsupported}
                          onCheckedChange={() => toggleModel(model)}
                        />
                        {formatModelLabel(model)}
                      </Label>
                      {countryNote ? (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <button
                                type="button"
                                aria-label={t(
                                  "aiSearch.promptExplorer.form.modelCountryInfoAriaLabel",
                                  { model: formatModelLabel(model) },
                                )}
                                className="text-muted-foreground"
                              />
                            }
                          >
                            <Info className="size-3.5" />
                          </TooltipTrigger>
                          <TooltipContent>{countryNote}</TooltipContent>
                        </Tooltip>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </FieldSet>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <Label className="font-normal">
                <Checkbox
                  checked={form.webSearch}
                  onCheckedChange={onWebSearchChange}
                />
                {t("aiSearch.promptExplorer.form.allowWebSearch")}
              </Label>
              <Combobox
                items={countryItems}
                value={
                  allCountryItems.find(
                    (item) => item.value === form.webSearchCountryCode,
                  ) ?? null
                }
                itemToStringLabel={(item) => item.label}
                autoHighlight
                onValueChange={(item) => {
                  if (item) onCountryChange(item.value);
                }}
                disabled={!form.webSearch}
              >
                <ComboboxInput
                  aria-label={t(
                    "aiSearch.promptExplorer.form.countryAriaLabel",
                  )}
                  placeholder={t("common.country.searchPlaceholder")}
                  className="w-full sm:w-80"
                />
                <ComboboxContent>
                  <ComboboxEmpty>
                    {t("aiSearch.promptExplorer.form.noSupportedCountries")}
                  </ComboboxEmpty>
                  <ComboboxList>
                    {(item: CountryOptionItem) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      aria-label={t(
                        "aiSearch.promptExplorer.form.countryInfoAriaLabel",
                      )}
                      className="text-muted-foreground"
                    />
                  }
                >
                  <Info className="size-4" />
                </TooltipTrigger>
                <TooltipContent>
                  {t("aiSearch.promptExplorer.form.countryInfoTooltip")}
                </TooltipContent>
              </Tooltip>
            </div>
            <Button
              type="submit"
              className="px-6"
              disabled={supportedModels.length === 0}
            >
              {t(
                pluralKey(
                  supportedModels.length,
                  "aiSearch.promptExplorer.form.runModelsOne",
                  "aiSearch.promptExplorer.form.runModelsOther",
                ),
                { count: formatNumber(supportedModels.length) },
              )}
            </Button>
          </div>

          {validationError ? (
            <p role="alert" className="text-sm text-destructive">
              {validationError}
            </p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
