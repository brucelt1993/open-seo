import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SegmentedToggle } from "@/client/components/SegmentedToggle";
import { useI18n } from "@/client/i18n";
import { setDistanceUnit } from "@/serverFunctions/distance-unit";
import { DistanceUnit } from "@/shared/distance-unit";
import { distanceUnitQueryOptions } from "./distanceUnitQueries";

export function DistanceUnitSetting() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const query = useQuery(distanceUnitQueryOptions());
  const save = useMutation({
    mutationFn: (unit: DistanceUnit) => setDistanceUnit({ data: { unit } }),
    onSuccess: (_, unit) => {
      queryClient.setQueryData(distanceUnitQueryOptions().queryKey, unit);
      toast.success(
        t(
          unit === DistanceUnit.Mi
            ? "settings.appearance.distanceUnit.savedMiles"
            : "settings.appearance.distanceUnit.savedKilometers",
        ),
      );
    },
    onError: () =>
      toast.error(t("settings.appearance.distanceUnit.saveFailed")),
  });
  if (!query.data) return null;

  const unitOptions = [
    {
      value: DistanceUnit.Mi,
      icon: null,
      label: t("settings.appearance.distanceUnit.miles"),
    },
    {
      value: DistanceUnit.Km,
      icon: null,
      label: t("settings.appearance.distanceUnit.kilometers"),
    },
  ];

  return (
    <div className="flex items-center justify-between gap-6">
      <span className="text-sm">
        {t("settings.appearance.distanceUnit.label")}
      </span>
      <SegmentedToggle
        showLabels
        items={unitOptions}
        value={save.isPending ? save.variables : query.data}
        disabled={save.isPending}
        onChange={(unit) => save.mutate(unit)}
      />
    </div>
  );
}
