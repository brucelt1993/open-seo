import { AlertTriangle, Info } from "lucide-react";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { RichText, useI18n } from "@/client/i18n";
import { isEveryAppClientAuthMode } from "@/lib/auth-mode";

const EVERY_APP_GOOGLE_SETUP_URL =
  "https://everyapp.com/docs/providers/google#connect-accounts";
const EVERY_APP_GOOGLE_REDIRECT_URI =
  "https://<your gateway>/connect/google-workspace/callback";
const EVERY_APP_GOOGLE_SECRET_COMMAND =
  "pnpm everyapp secret set GOOGLE_WORKSPACE_CLIENT_ID GOOGLE_WORKSPACE_CLIENT_SECRET";

export function GoogleOAuthSetupWarning({
  integrationName,
  docsUrl,
}: {
  integrationName: string;
  docsUrl: string;
}) {
  const { t } = useI18n();
  if (isEveryAppClientAuthMode()) {
    // Google connects through the gateway, which holds the Google client;
    // OpenSEO holds none here (server/features/google/googleAccess.ts).
    return (
      <Alert variant="info">
        <Info className="size-4" />
        <AlertTitle>
          {t("integrations.google.oauthWarning.everyAppTitle")}
        </AlertTitle>
        <AlertDescription>
          <p>
            <RichText
              id="integrations.google.oauthWarning.everyAppDescription"
              values={{
                integrationName,
                redirectUri: EVERY_APP_GOOGLE_REDIRECT_URI,
                command: EVERY_APP_GOOGLE_SECRET_COMMAND,
              }}
              components={{
                uri: (children) => <code>{children}</code>,
                cmd: (children) => <code>{children}</code>,
              }}
            />
          </p>
          <SafeExternalLink
            url={EVERY_APP_GOOGLE_SETUP_URL}
            label={t("integrations.google.oauthWarning.everyAppLink")}
            className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
          />
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert variant="warning">
      <AlertTriangle className="size-4" />
      <AlertTitle>
        {t("integrations.google.oauthWarning.standardTitle")}
      </AlertTitle>
      <AlertDescription>
        <p>
          {t("integrations.google.oauthWarning.standardDescription", {
            integrationName,
          })}
        </p>
        <SafeExternalLink
          url={docsUrl}
          label={t("common.authError.openSetupGuide")}
          className="inline-flex items-center gap-1 font-medium underline underline-offset-2"
        />
      </AlertDescription>
    </Alert>
  );
}
