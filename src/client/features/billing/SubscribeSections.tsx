import { ChevronLeft } from "lucide-react";
import { QueryError } from "@/client/components/QueryState";
import { StatusScreen } from "@/client/components/StatusScreen";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/client/components/ui/toggle-group";
import {
  PLAN_FOOTER_LINK_CLASS,
  PlanGuarantee,
} from "@/client/features/billing/PlanOfferCard";
import { PlanPageAccountMenu } from "@/client/features/billing/PlanPageAccountMenu";
import { RichText, useI18n } from "@/client/i18n";
import { captureClientEvent } from "@/client/lib/posthog";
import { SUPPORT_EMAIL } from "@/client/lib/support";

// The billing period switch is a segmented control: the chosen period sits
// raised on the muted track.
const PERIOD_ITEM_CLASS =
  "h-8 gap-2 rounded-md! px-3 text-muted-foreground hover:bg-transparent aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm";

export function SubscribeFinalizingScreen() {
  const { t } = useI18n();
  return (
    <StatusScreen
      logo
      size="sm"
      title={t("billing.subscribe.finalizingTitle")}
      pending
      description={t("billing.subscribe.finalizingDescription")}
      footer={
        <RichText
          id="billing.subscribe.finalizingFooter"
          values={{ email: SUPPORT_EMAIL }}
          components={{
            email: (children) => (
              <a
                className="underline underline-offset-2 hover:text-foreground"
                href={`mailto:${SUPPORT_EMAIL}`}
              >
                {children}
              </a>
            ),
          }}
        />
      }
    />
  );
}

export function SubscribeUnavailableScreen({
  cause,
  onRetry,
  isRetrying,
}: {
  cause: unknown;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  const { t } = useI18n();
  return (
    <StatusScreen
      logo
      title={t("billing.subscribe.unavailableTitle")}
      size="sm"
    >
      <QueryError
        cause={cause}
        fallback={t("billing.subscribe.unavailableFallback")}
        onRetry={onRetry}
        isRetrying={isRetrying}
      />
    </StatusScreen>
  );
}

export function SubscribeHeader({
  isUpgradeFlow,
  onBack,
  email,
  title,
  yearly,
  onYearlyChange,
}: {
  isUpgradeFlow: boolean;
  onBack: () => void;
  email: string | undefined;
  title: string;
  yearly: boolean;
  onYearlyChange: (yearly: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <>
      {/* Pinned like the account menu across from it, at the same height. */}
      {isUpgradeFlow ? (
        <div className="fixed top-4 left-4 z-20">
          <Button variant="ghost" onClick={onBack}>
            <ChevronLeft />
            {t("billing.subscribe.backToApp")}
          </Button>
        </div>
      ) : null}
      <PlanPageAccountMenu email={email} />

      <div className="space-y-6">
        <div className="mx-auto max-w-md space-y-2 text-center">
          <img
            src="/transparent-logo.png"
            alt="OpenSEO"
            className="mx-auto mb-4 size-10 rounded-lg"
          />
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm text-balance text-muted-foreground">
            {t("billing.subscribe.subtitle")}
          </p>
        </div>

        <ToggleGroup
          spacing={0}
          value={[yearly ? "yearly" : "monthly"]}
          onValueChange={(next) => {
            // A press on the active item empties the group. Keep one item on.
            if (next[0]) onYearlyChange(next[0] === "yearly");
          }}
          className="mx-auto rounded-lg bg-foreground/[0.06] p-1"
          aria-label={t("billing.subscribe.periodAriaLabel")}
        >
          <ToggleGroupItem value="monthly" className={PERIOD_ITEM_CLASS}>
            {t("billing.subscribe.monthly")}
          </ToggleGroupItem>
          <ToggleGroupItem value="yearly" className={PERIOD_ITEM_CLASS}>
            {t("billing.subscribe.yearly")}
            <Badge variant="soft">{t("billing.subscribe.yearlyBadge")}</Badge>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </>
  );
}

export function SubscribeFooter() {
  const { t } = useI18n();
  return (
    <div className="space-y-2">
      <PlanGuarantee />
      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <a
          className={PLAN_FOOTER_LINK_CLASS}
          href="https://openseo.so/pricing"
          target="_blank"
          rel="noreferrer"
          onClick={() => captureClientEvent("billing:pricing_estimator_click")}
        >
          {t("billing.subscribe.creditsEstimatorLink")}{" "}
          <span aria-hidden="true">&#8599;</span>
        </a>
        <span aria-hidden="true">&middot;</span>
        <span>
          <RichText
            id="billing.subscribe.questionsFooter"
            values={{ email: SUPPORT_EMAIL }}
            components={{
              email: (children) => (
                <a
                  className={PLAN_FOOTER_LINK_CLASS}
                  href={`mailto:${SUPPORT_EMAIL}`}
                >
                  {children}
                </a>
              ),
            }}
          />
        </span>
      </p>
    </div>
  );
}
