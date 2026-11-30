import { lazy, Suspense, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { revalidateLogic } from "@tanstack/react-form";
import { useAppForm } from "@/client/components/form/useAppForm";
import { FormDialog } from "@/client/components/FormDialog";
import {
  cleanKeywords,
  KeywordFields,
} from "@/client/components/KeywordFields";
import {
  MAX_LOCAL_KEYWORD_LENGTH,
  MAX_LOCAL_KEYWORDS,
} from "@/types/schemas/local-seo";
import { Button } from "@/client/components/ui/button";
import { Skeleton } from "@/client/components/ui/skeleton";
import { QueryError } from "@/client/components/QueryState";
import {
  createLocalTracker,
  lookupLocalBusiness,
} from "@/serverFunctions/local-seo";
import { SerpLocationCombobox } from "@/client/components/SerpLocationCombobox";
import { usePrewarmSerpLocations } from "@/client/components/usePrewarmSerpLocations";
import { Field, FieldError, FieldLabel } from "@/client/components/ui/field";
import { useProjectMarket } from "@/client/features/projects/useProjectMarket";
import { useI18n } from "@/client/i18n";
import { getIsoCountryCode } from "@/shared/keyword-locations";
import { LocalListingChoices, type Listing } from "./LocalListingChoices";
import { LOCAL_AREAS, localAreaItems, type LocalArea } from "./localAreas";
import { useDistanceUnit } from "./useDistanceUnit";
import { LocalCenterField } from "./LocalCenterField";

const ListingMap = lazy(() => import("./LocalListingMap"));

export function LocalTrackerDialog({
  projectId,
  onClose,
  onCreated,
}: {
  projectId: string;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const [listing, setListing] = useState<Listing | null>(null);
  return listing ? (
    <TrackerSettings
      projectId={projectId}
      listing={listing}
      onClose={onClose}
      onCreated={onCreated}
    />
  ) : (
    <ListingLookup
      projectId={projectId}
      onClose={onClose}
      onSelect={setListing}
    />
  );
}

function ListingLookup({
  projectId,
  onClose,
  onSelect,
}: {
  projectId: string;
  onClose: () => void;
  onSelect: (listing: Listing) => void;
}) {
  const { t } = useI18n();
  const market = useProjectMarket(projectId);
  const countryCode = market ? getIsoCountryCode(market.locationCode) : "us";
  usePrewarmSerpLocations(countryCode, Boolean(market));
  const [selected, setSelected] = useState(0);
  const lookup = useMutation({
    mutationFn: (data: { query: string; locationName: string }) =>
      lookupLocalBusiness({ data: { projectId, ...data } }),
    // A single match needs no picking, so setup opens straight away.
    onSuccess: (found) => {
      setSelected(0);
      if (found.length === 1) onSelect(found[0]);
    },
  });
  const lookupSchema = useMemo(
    () =>
      z.object({
        query: z
          .string()
          .trim()
          .min(2, t("localSeo.trackerDialog.validation.businessNameRequired"))
          .max(200),
        locationName: z
          .string()
          .min(1, t("localSeo.trackerDialog.validation.cityRequired")),
      }),
    [t],
  );
  const form = useAppForm({
    defaultValues: { query: "", locationName: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: lookupSchema },
    onSubmit: async ({ value }) => {
      await lookup.mutateAsync(value);
    },
  });
  const listings = lookup.data && lookup.data.length > 1 ? lookup.data : null;
  return (
    <FormDialog
      title={t("localSeo.trackerDialog.lookupTitle")}
      onClose={onClose}
      wide={Boolean(listings)}
      actions={
        listings ? (
          <>
            <Button variant="outline" onClick={() => lookup.reset()}>
              {t("localSeo.trackerDialog.searchAgain")}
            </Button>
            <Button onClick={() => onSelect(listings[selected])}>
              {t("localSeo.trackerDialog.useListing")}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>
              {t("common.actions.cancel")}
            </Button>
            <Button
              type="submit"
              form="local-business-lookup"
              pending={lookup.isPending}
            >
              {t("localSeo.trackerDialog.findListing")}
            </Button>
          </>
        )
      }
    >
      {listings ? (
        <div className="grid gap-4 md:grid-cols-2">
          <LocalListingChoices
            listings={listings}
            selected={selected}
            onSelectedChange={setSelected}
          />
          <div className="min-h-80 overflow-hidden rounded-lg border border-border">
            <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
              <ListingMap
                projectId={projectId}
                listings={listings}
                selected={selected}
                onSelectedChange={setSelected}
              />
            </Suspense>
          </div>
        </div>
      ) : (
        <form.AppForm>
          <form.Form id="local-business-lookup" className="space-y-4">
            <form.AppField name="query">
              {(field) => (
                <field.TextField
                  label={t("localSeo.trackerDialog.businessNameLabel")}
                  placeholder={t(
                    "localSeo.trackerDialog.businessNamePlaceholder",
                  )}
                />
              )}
            </form.AppField>
            <form.Field name="locationName">
              {(field) => {
                const error = field.state.meta.errors[0]?.message;
                return (
                  <Field data-invalid={Boolean(error) || undefined}>
                    <FieldLabel htmlFor="local-business-city">
                      {t("localSeo.trackerDialog.cityLabel")}
                    </FieldLabel>
                    <SerpLocationCombobox
                      id="local-business-city"
                      value={field.state.value || undefined}
                      onChange={(value) => field.handleChange(value ?? "")}
                      countryCode={countryCode}
                      invalid={Boolean(error)}
                    />
                    {error ? <FieldError>{error}</FieldError> : null}
                  </Field>
                );
              }}
            </form.Field>
          </form.Form>
        </form.AppForm>
      )}
      {lookup.isPending && (
        <p className="text-sm text-muted-foreground">
          {t("localSeo.trackerDialog.searching")}
        </p>
      )}
      {lookup.isError && (
        <QueryError
          title={t("localSeo.trackerDialog.lookupErrorTitle")}
          cause={lookup.error}
          fallback={t("localSeo.trackerDialog.lookupErrorFallback")}
        />
      )}
      {lookup.isSuccess && lookup.data.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {t("localSeo.trackerDialog.notFound")}
        </p>
      )}
    </FormDialog>
  );
}

function TrackerSettings({
  projectId,
  listing,
  onClose,
  onCreated,
}: {
  projectId: string;
  listing: Listing;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const { t, formatNumber } = useI18n();
  const { business, suggestedKeywords } = listing;
  const queryClient = useQueryClient();
  const unit = useDistanceUnit();
  const areaItems = useMemo(
    () => localAreaItems(unit, t, formatNumber),
    [unit, t, formatNumber],
  );
  const create = useMutation({
    mutationFn: (input: Parameters<typeof createLocalTracker>[0]["data"]) =>
      createLocalTracker({ data: input }),
    onSuccess: (tracker) => {
      void queryClient.invalidateQueries({ queryKey: ["localSeo", projectId] });
      onCreated(tracker.id);
    },
  });
  const form = useAppForm({
    defaultValues: {
      keywords: suggestedKeywords.length ? suggestedKeywords : [""],
      area: "town" as LocalArea,
      center: { latitude: business.latitude, longitude: business.longitude },
    },
    onSubmit: async ({ value }) => {
      const area = LOCAL_AREAS[value.area];
      await create.mutateAsync({
        projectId,
        // The tracker's coordinates are the grid's center.
        business: { ...business, ...value.center },
        keywords: cleanKeywords(value.keywords),
        gridSize: area.gridSize,
        spacingKm: area.spacingKm,
      });
    },
  });
  return (
    <FormDialog
      title={t("localSeo.trackerDialog.setupTitle")}
      onClose={onClose}
      actions={
        <>
          <Button
            variant="outline"
            disabled={create.isPending}
            onClick={onClose}
          >
            {t("common.actions.cancel")}
          </Button>
          <Button
            type="submit"
            form="local-tracker-settings"
            pending={create.isPending}
          >
            {t("localSeo.trackerDialog.saveBusiness")}
          </Button>
        </>
      }
    >
      <div>
        <p className="text-sm font-medium">{business.title}</p>
        <p className="text-sm text-muted-foreground">{business.address}</p>
      </div>
      <form.AppForm>
        <form.Form id="local-tracker-settings" className="space-y-4">
          <form.Field name="keywords">
            {(field) => (
              <KeywordFields
                label={t("localSeo.keywordsDialog.fieldLabel")}
                placeholder={t("localSeo.keywordsDialog.fieldPlaceholder")}
                max={MAX_LOCAL_KEYWORDS}
                maxLength={MAX_LOCAL_KEYWORD_LENGTH}
                value={field.state.value}
                onChange={field.handleChange}
              />
            )}
          </form.Field>
          <form.AppField name="area">
            {(field) => (
              <field.SelectField
                label={t("localSeo.areaDialog.areaLabel")}
                description={t("localSeo.trackerDialog.areaDescription")}
                items={areaItems}
              />
            )}
          </form.AppField>
          <form.Subscribe selector={(state) => state.values.area}>
            {(area) => (
              <form.Field name="center">
                {(field) => (
                  <LocalCenterField
                    projectId={projectId}
                    center={field.state.value}
                    grid={LOCAL_AREAS[area]}
                    onChange={field.handleChange}
                    note={
                      business.address
                        ? undefined
                        : t("localSeo.trackerDialog.noAddressNote")
                    }
                  />
                )}
              </form.Field>
            )}
          </form.Subscribe>
        </form.Form>
      </form.AppForm>
      {create.isError && (
        <QueryError
          error={create.error}
          fallback={t("localSeo.trackerDialog.saveError")}
        />
      )}
    </FormDialog>
  );
}
