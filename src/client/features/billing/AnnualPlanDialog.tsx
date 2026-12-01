import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { getLocalizedPlanName } from "@/client/features/billing/billingPlanDisplay";
import { useI18n } from "@/client/i18n";
import { SUPPORT_EMAIL } from "@/client/lib/support";

// Checkout sells the yearly plans to organizations without a plan. A monthly
// subscriber who picks one on /subscribe is sent to support, who credit what
// is left of the month they paid for.
export function AnnualPlanDialog({
  open,
  onOpenChange,
  planId,
  planName,
  annualPriceUsd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  planId?: string;
  planName: string;
  annualPriceUsd: number;
}) {
  const { t, formatNumber } = useI18n();
  const displayPlanName = getLocalizedPlanName(planId, planName, t);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("billing.annualDialog.title")}</DialogTitle>
          <DialogDescription>
            {t("billing.annualDialog.description", {
              email: SUPPORT_EMAIL,
              plan: displayPlanName,
              price: formatNumber(annualPriceUsd),
            })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            nativeButton={false}
            render={
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                  `Yearly ${planName}`,
                )}`}
              />
            }
          >
            {t("billing.annualDialog.cta")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
