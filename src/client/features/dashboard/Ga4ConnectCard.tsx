import { useState } from "react";
import { toast } from "sonner";
import { ChartLine } from "lucide-react";
import { CardShell } from "@/client/components/CardShell";
import { EmptyState } from "@/client/components/EmptyState";
import { Button } from "@/client/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { GoogleConnectionCard } from "@/client/features/integrations/GoogleConnectionCard";
import { GoogleAnalyticsLogo } from "@/client/features/integrations/GoogleProductLogos";
import { googlePickerPending } from "@/client/features/integrations/useGooglePickerResume";
import { useI18n } from "@/client/i18n";
import { captureClientEvent } from "@/client/lib/posthog";
import { dismissDashboardGa4Card } from "@/serverFunctions/dashboard";

export function Ga4ConnectCard({
  projectId,
  connected,
}: {
  projectId: string;
  connected: boolean;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  // Back from Google's consent screen, the person already said yes: open
  // the property picker instead of asking again.
  const [usesGa4, setUsesGa4] = useState(() =>
    googlePickerPending("ga4", projectId),
  );
  const dismissMutation = useMutation({
    mutationFn: () => dismissDashboardGa4Card({ data: { projectId } }),
    onSuccess: () => {
      toast.success(t("dashboard.ga4.dismissToastTitle"), {
        description: t("dashboard.ga4.dismissToastDescription"),
        duration: 10000,
      });
      void queryClient.invalidateQueries({
        queryKey: ["dashboardActivation", projectId],
      });
    },
  });

  if (!connected && !usesGa4)
    return (
      <CardShell
        title={t("dashboard.ga4.title")}
        icon={<GoogleAnalyticsLogo className="size-5" />}
      >
        <EmptyState
          variant="plain"
          icon={ChartLine}
          title={t("dashboard.ga4.connectPromptTitle")}
          description={t("dashboard.ga4.connectPromptDescription")}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button onClick={() => setUsesGa4(true)}>
                {t("dashboard.ga4.connectYes")}
              </Button>
              <Button
                variant="outline"
                disabled={dismissMutation.isPending}
                onClick={() => {
                  captureClientEvent("dashboard:ga4_dismiss");
                  dismissMutation.mutate();
                }}
              >
                {t("dashboard.ga4.connectNo")}
              </Button>
            </div>
          }
        />
      </CardShell>
    );
  return (
    <GoogleConnectionCard
      provider="ga4"
      projectId={projectId}
      prominent
      onDismiss={
        connected
          ? undefined
          : () => {
              captureClientEvent("dashboard:ga4_dismiss");
              dismissMutation.mutate();
            }
      }
      dismissing={dismissMutation.isPending}
    />
  );
}
