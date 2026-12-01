import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { GateCard } from "@/client/components/GateCard";
import { Button } from "@/client/components/ui/button";
import { useI18n } from "@/client/i18n";

/**
 * Shown on the chat route until the user opts into Sam. Sam is the OpenSEO
 * MCP plus skills wrapped in an in-app chat; the agents people already use
 * run that same toolset with a more mature harness, so the primary action
 * points there and Sam is the explicit fallback.
 */
export function SamBetaGate({ onContinue }: { onContinue: () => void }) {
  const { t } = useI18n();
  return (
    <GateCard
      icon={Sparkles}
      title={t("sam.betaGate.title")}
      description={
        <>
          <p>{t("sam.betaGate.body")}</p>
          <p>{t("sam.betaGate.caveat")}</p>
        </>
      }
      actions={
        <>
          <Button size="lg" nativeButton={false} render={<Link to="/ai" />}>
            {t("sam.betaGate.setupAgent")}
          </Button>
          <Button size="lg" variant="ghost" onClick={onContinue}>
            {t("sam.betaGate.continueButton")}
          </Button>
        </>
      }
    />
  );
}
