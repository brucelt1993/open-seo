import { Link } from "@tanstack/react-router";
import { ShieldAlert, Wrench } from "lucide-react";
import { GateCard } from "@/client/components/GateCard";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import { RichText, useI18n } from "@/client/i18n";
import { isEveryAppClientAuthMode } from "@/lib/auth-mode";

export function SamSetupGate({
  errorMessage,
  isRefetching,
  onRetry,
}: {
  errorMessage: string | null;
  isRefetching: boolean;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  return (
    <GateCard
      icon={Wrench}
      tone="warning"
      title={t("sam.setupGate.title")}
      description={
        <>
          <p>
            <RichText
              id={
                isEveryAppClientAuthMode()
                  ? "sam.setupGate.everyAppDescription"
                  : "sam.setupGate.selfHostDescription"
              }
              components={{
                code: (text) => <code>{text}</code>,
              }}
            />
          </p>
          <p className="text-xs">
            <RichText
              id="sam.setupGate.guideHint"
              components={{
                link: (text) => (
                  <Link
                    className="underline underline-offset-2 hover:text-foreground"
                    to="/help/openrouter-api-key"
                  >
                    {text}
                  </Link>
                ),
              }}
            />
          </p>
        </>
      }
      actions={
        <>
          <Button size="lg" pending={isRefetching} onClick={onRetry}>
            {t("sam.setupGate.confirmButton")}
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={
              <a
                href="https://openrouter.ai/settings/keys"
                target="_blank"
                rel="noreferrer"
              />
            }
          >
            {t("sam.setupGate.openKeysButton")}
          </Button>
        </>
      }
    >
      {errorMessage ? (
        <Alert variant="warning">
          <ShieldAlert />
          <AlertDescription className="text-foreground">
            {errorMessage}
          </AlertDescription>
        </Alert>
      ) : null}
    </GateCard>
  );
}
