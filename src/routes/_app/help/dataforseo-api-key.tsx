import { createFileRoute } from "@tanstack/react-router";
import {
  CommandBlock,
  helpLinkClassName,
  SecretHelpPage,
} from "@/client/features/help/SecretHelpPage";
import { RichText, useI18n } from "@/client/i18n";
import { pageHead } from "@/client/lib/pageHead";

const DATAFORSEO_API_ACCESS_URL = "https://app.dataforseo.com/api-access";
const TREG_URL = "https://treg.to";

export const Route = createFileRoute("/_app/help/dataforseo-api-key")({
  head: () => pageHead("help.dataforseo.pageTitle"),
  component: DataforseoApiKeyHelpPage,
});

function DataforseoApiKeyHelpPage() {
  const { t } = useI18n();
  const requestStep = (
    <li>
      <RichText
        id="help.dataforseo.steps.request"
        components={{
          link: (children) => (
            <a
              className={helpLinkClassName}
              href={DATAFORSEO_API_ACCESS_URL}
              target="_blank"
              rel="noreferrer"
            >
              {children}
            </a>
          ),
        }}
      />
    </li>
  );
  const encodeStep = (
    <li>
      {t("help.dataforseo.steps.encode")}
      <CommandBlock command="printf '%s' 'YOUR_LOGIN:YOUR_PASSWORD' | base64" />
    </li>
  );
  return (
    <SecretHelpPage
      title={t("help.dataforseo.title")}
      intro={
        <RichText
          id="help.dataforseo.intro"
          components={{ code: (children) => <code>{children}</code> }}
        />
      }
      everyAppIntro={t("help.dataforseo.everyAppIntro")}
      secretName="DATAFORSEO_API_KEY"
      steps={
        <>
          {requestStep}
          {encodeStep}
          <li>
            <RichText
              id="help.dataforseo.steps.save"
              components={{ code: (children) => <code>{children}</code> }}
            />
          </li>
        </>
      }
      everyAppSteps={
        <>
          {requestStep}
          {encodeStep}
          <li>
            {t("help.dataforseo.everyAppSteps.runCommand")}
            <CommandBlock command="pnpm everyapp secret set DATAFORSEO_API_KEY" />
          </li>
          <li>{t("help.dataforseo.everyAppSteps.reload")}</li>
          <li>
            <RichText
              id="help.dataforseo.everyAppSteps.treg"
              components={{
                link: (children) => (
                  <a
                    className={helpLinkClassName}
                    href={TREG_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {children}
                  </a>
                ),
              }}
            />
            <CommandBlock command="pnpm everyapp secret set TREG_API_TOKEN" />
          </li>
        </>
      }
      dashboardPasteStep={t("help.dataforseo.dashboardPasteStep")}
      terminalPromptHint={
        <RichText
          id="help.dataforseo.terminalPromptHint"
          components={{ code: (children) => <code>{children}</code> }}
        />
      }
    />
  );
}
