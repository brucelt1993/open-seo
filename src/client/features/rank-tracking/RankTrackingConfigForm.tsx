import { useId, useMemo, useState, type ReactNode } from "react";
import { revalidateLogic, useStore } from "@tanstack/react-form";
import { Info } from "lucide-react";
import { useAppForm } from "@/client/components/form/useAppForm";
import { CountryCombobox } from "@/client/components/CountryCombobox";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Field, FieldLabel } from "@/client/components/ui/field";
import type { RankTrackingConfig } from "@/types/schemas/rank-tracking";
import { domainField, normalizeDomain } from "@/types/schemas/domain";
import { estimateRankCheckCredits, pagesToDepth } from "@/shared/rank-tracking";
import { getLanguageCode } from "@/client/features/keywords/locations";
import {
  SERP_LANGUAGE_OPTIONS,
  getIsoCountryCode,
} from "@/shared/keyword-locations";
import type { ProjectMarket } from "@/client/features/projects/types";
import { pluralKey, RichText, useI18n, type tSync } from "@/client/i18n";
import { getFieldError } from "@/client/lib/forms";
import { parseDbTimestamp } from "@/client/lib/db-timestamp";
import { SearchTargetingField } from "./SearchTargetingField";
import { KeywordSuggestionStep } from "./KeywordSuggestionStep";
import {
  useSaveConfigMutations,
  type SaveConfigInput,
} from "./useSaveConfigMutations";
import { ScheduleField } from "./ScheduleField";
import {
  localScheduleTimeFrom,
  randomScheduleDate,
  withBrowserTimeZone,
  type LocalScheduleTime,
} from "./scheduleTime";

export type RankTrackingConfigModalProps = {
  projectId: string;
  existingConfig?: RankTrackingConfig | null;
  onClose: () => void;
  onSaved: (createdConfigId?: string) => void;
  onConfigCreated?: () => void;
};

type ConfigFormValues = Omit<SaveConfigInput, "scheduleTime"> & {
  scheduleTime: LocalScheduleTime;
};

function validateConfig(values: ConfigFormValues, t: typeof tSync) {
  const fields: Partial<Record<keyof ConfigFormValues, string>> = {};
  if (!values.domain.trim()) {
    fields.domain = t("rankTracking.configModal.domainRequired");
  } else if (!domainField.safeParse(values.domain).success) {
    fields.domain = t("rankTracking.configModal.domainInvalid");
  }
  if (values.targetingMode === "local" && !values.locationName) {
    fields.locationName = t("rankTracking.configModal.localLocationRequired");
  }
  return Object.keys(fields).length > 0 ? { fields } : undefined;
}

export function RankTrackingConfigModalContent({
  projectId,
  existingConfig,
  initialMarket,
  onClose,
  onSaved,
  onConfigCreated,
}: RankTrackingConfigModalProps & { initialMarket: ProjectMarket }) {
  const { t, locale, formatNumber, formatLanguageName } = useI18n();
  const countryId = useId();
  const languageItems = useMemo(
    () =>
      SERP_LANGUAGE_OPTIONS.map((language) => ({
        value: language.code,
        label:
          locale === "en"
            ? language.label
            : formatLanguageName(language.code, language.label),
      })),
    [formatLanguageName, locale],
  );
  const isEdit = !!existingConfig;
  const [createdConfigId, setCreatedConfigId] = useState<string>();
  // An untouched edit leaves the stored run time alone; anything that changes
  // the schedule sends the time on screen so it is the one that gets saved.
  const [scheduleTimeEdited, setScheduleTimeEdited] = useState(false);

  const deviceItems = useMemo<
    { value: SaveConfigInput["devices"]; label: string }[]
  >(
    () => [
      { value: "both", label: t("rankTracking.configModal.devicesBothOption") },
      {
        value: "desktop",
        label: t("rankTracking.configModal.devicesDesktopOption"),
      },
      {
        value: "mobile",
        label: t("rankTracking.configModal.devicesMobileOption"),
      },
    ],
    [t],
  );
  const depthItems = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => i + 1).map((pages) => ({
        value: pagesToDepth(pages),
        label: t(
          pluralKey(
            pages,
            "rankTracking.configModal.depthOptionOne",
            "rankTracking.configModal.depthOptionOther",
          ),
          {
            pages: formatNumber(pages),
            results: formatNumber(pages * 10),
          },
        ),
      })),
    [t, formatNumber],
  );

  const { createMutation, updateMutation } = useSaveConfigMutations({
    projectId,
    existingConfig,
    onCreated: (configId) => {
      setCreatedConfigId(configId);
      onConfigCreated?.();
    },
    onUpdated: () => onSaved(),
  });

  // Built once: the schedule default is random, and new default values would
  // reset the form on every render.
  const [defaultValues] = useState<ConfigFormValues>(() => ({
    domain: existingConfig?.domain ?? "",
    locationCode: existingConfig?.locationCode ?? initialMarket.locationCode,
    languageCode: existingConfig?.languageCode ?? initialMarket.languageCode,
    targetingMode: existingConfig?.locationName ? "local" : "national",
    locationName: existingConfig?.locationName ?? undefined,
    devices: existingConfig?.devices ?? "mobile",
    schedule: existingConfig?.scheduleInterval ?? "weekly",
    // Shown and edited in the browser's timezone; the server converts it to UTC.
    scheduleTime: localScheduleTimeFrom(
      existingConfig?.nextCheckAt
        ? parseDbTimestamp(existingConfig.nextCheckAt)
        : randomScheduleDate(),
    ),
    serpDepth: existingConfig?.serpDepth ?? 40,
  }));

  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: ({ value }) => validateConfig(value, t) },
    onSubmit: async ({ value, formApi }) => {
      const domain = domainField.parse(value.domain);
      formApi.setFieldValue("domain", domain);
      const sendScheduleTime =
        value.schedule !== "manual" &&
        (!existingConfig ||
          scheduleTimeEdited ||
          value.schedule !== existingConfig.scheduleInterval);
      const input: SaveConfigInput = {
        ...value,
        domain,
        scheduleTime: sendScheduleTime
          ? withBrowserTimeZone(value.scheduleTime)
          : undefined,
      };
      await (isEdit
        ? updateMutation.mutateAsync(input)
        : createMutation.mutateAsync(input));
    },
  });
  const values = useStore(form.store, (state) => state.values);
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting);

  const closeKeywordStep = () => onSaved(createdConfigId);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (open || isSubmitting) return;
        if (createdConfigId) closeKeywordStep();
        else onClose();
      }}
    >
      <DialogContent
        showCloseButton={!!createdConfigId}
        className={createdConfigId ? "sm:max-w-3xl" : "sm:max-w-lg"}
      >
        {createdConfigId ? (
          <KeywordSuggestionStep
            configId={createdConfigId}
            projectId={projectId}
            domain={values.domain}
            locationCode={values.locationCode}
            onDone={onSaved}
            onClose={closeKeywordStep}
          />
        ) : (
          <form.AppForm>
            <form.Form className="flex flex-col gap-4">
              <DialogHeader>
                <DialogTitle>
                  {isEdit
                    ? t("rankTracking.configModal.editTitle")
                    : t("rankTracking.configModal.addTitle")}
                </DialogTitle>
              </DialogHeader>

              <form.AppField
                name="domain"
                listeners={{
                  onBlur: ({ value }) => {
                    try {
                      form.setFieldValue("domain", normalizeDomain(value), {
                        dontValidate: true,
                      });
                    } catch {
                      // Keep invalid partial input editable; submit shows the error.
                    }
                  },
                }}
              >
                {(field) => (
                  <field.TextField
                    label={t("rankTracking.configModal.domainLabel")}
                    placeholder={t(
                      "rankTracking.configModal.domainPlaceholder",
                    )}
                  />
                )}
              </form.AppField>

              <Field>
                <FieldLabel htmlFor={countryId}>
                  {t("rankTracking.configModal.countryLabel")}
                </FieldLabel>
                <CountryCombobox
                  id={countryId}
                  value={values.locationCode}
                  onChange={(locationCode) => {
                    form.setFieldValue("locationCode", locationCode);
                    form.setFieldValue(
                      "languageCode",
                      getLanguageCode(locationCode),
                    );
                    // A picked city belongs to the previous country.
                    form.setFieldValue("locationName", undefined);
                  }}
                />
              </Field>

              <form.Field name="locationName">
                {(field) => (
                  <SearchTargetingField
                    mode={values.targetingMode}
                    onModeChange={(mode) =>
                      form.setFieldValue("targetingMode", mode)
                    }
                    locationName={field.state.value}
                    onLocationNameChange={field.handleChange}
                    countryCode={getIsoCountryCode(values.locationCode)}
                    error={getFieldError(field.state.meta.errors) ?? undefined}
                  />
                )}
              </form.Field>

              <form.AppField name="languageCode">
                {(field) => (
                  <field.SelectField
                    label={t("rankTracking.configModal.languageLabel")}
                    items={languageItems}
                    description={t(
                      "rankTracking.configModal.languageDescription",
                    )}
                  />
                )}
              </form.AppField>

              <div className="flex flex-col gap-1.5">
                <form.AppField name="devices">
                  {(field) => (
                    <field.SelectField
                      label={t("rankTracking.configModal.devicesLabel")}
                      items={deviceItems}
                      description={t(
                        "rankTracking.configModal.devicesDescription",
                      )}
                    />
                  )}
                </form.AppField>
                {values.devices === "both" && (
                  <p className="flex items-start gap-1.5 text-xs text-info">
                    <Info className="mt-0.5 size-3.5 shrink-0" />
                    {t("rankTracking.configModal.bothDevicesNotice")}
                  </p>
                )}
              </div>

              <ScheduleField
                schedule={values.schedule}
                onScheduleChange={(schedule) =>
                  form.setFieldValue("schedule", schedule)
                }
                scheduleTime={values.scheduleTime}
                onScheduleTimeChange={(time) => {
                  form.setFieldValue("scheduleTime", time);
                  setScheduleTimeEdited(true);
                }}
              />

              <form.AppField name="serpDepth">
                {(field) => (
                  <field.SelectField
                    label={t("rankTracking.configModal.searchDepthLabel")}
                    items={depthItems}
                    description={t(
                      "rankTracking.configModal.searchDepthDescription",
                    )}
                  />
                )}
              </form.AppField>

              <CostEstimate
                devices={values.devices}
                serpDepth={values.serpDepth}
                schedule={values.schedule}
              />

              <DialogFooter>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  {t("common.actions.cancel")}
                </Button>
                <form.SubmitButton>
                  {isEdit
                    ? t("common.actions.saveChanges")
                    : t("rankTracking.configModal.addTitle")}
                </form.SubmitButton>
              </DialogFooter>
            </form.Form>
          </form.AppForm>
        )}
      </DialogContent>
    </Dialog>
  );
}

const priceTag = {
  price: (children: ReactNode) => (
    <span className="font-mono font-semibold text-foreground">{children}</span>
  ),
};

function CostEstimate({
  devices,
  serpDepth,
  schedule,
}: Pick<ConfigFormValues, "devices" | "serpDepth" | "schedule">) {
  const { t } = useI18n();
  const { costUsd: costPerKeyword } = estimateRankCheckCredits(
    ["plain keyword"],
    devices,
    serpDepth,
  );
  const checksPerMonth =
    schedule === "daily" ? 30 : schedule === "weekly" ? 4 : 1;
  return (
    <div className="space-y-0.5 rounded-lg bg-muted px-3 py-2.5 text-xs text-muted-foreground">
      <div>
        <RichText
          id="rankTracking.configModal.costPerKeyword"
          values={{ cost: costPerKeyword.toFixed(4) }}
          components={priceTag}
        />
      </div>
      <div>{t("rankTracking.checkDuration")}</div>
      {schedule !== "manual" && (
        <div>
          <RichText
            id="rankTracking.configModal.costMonthlyEstimate"
            values={{ cost: (costPerKeyword * 50 * checksPerMonth).toFixed(2) }}
            components={priceTag}
          />
        </div>
      )}
    </div>
  );
}
