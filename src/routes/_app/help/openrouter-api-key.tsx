import { createFileRoute } from "@tanstack/react-router";
import {
  CommandBlock,
  helpLinkClassName,
  SecretHelpPage,
} from "@/client/features/help/SecretHelpPage";
import { RichText, useI18n } from "@/client/i18n";
import { pageHead } from "@/client/lib/pageHead";

const OPENROUTER_KEYS_URL = "https://openrouter.ai/settings/keys";

export const Route = createFileRoute("/_app/help/openrouter-api-key")({
  head: () => pageHead("help.openrouter.pageTitle"),
  component: OpenrouterApiKeyHelpPage,
});

function OpenrouterApiKeyHelpPage() {
  const { t } = useI18n();
  const accountStep = (
    <li>
      <RichText
        id="help.openrouter.steps.account"
        components={{
          link: (children) => (
            <a
              className={helpLinkClassName}
              href="https://openrouter.ai"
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
  const keyStep = (
    <li>
      <RichText
        id="help.openrouter.steps.createKey"
        components={{
          link: (children) => (
            <a
              className={helpLinkClassName}
              href={OPENROUTER_KEYS_URL}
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
  return (
    <SecretHelpPage
      title={t("help.openrouter.title")}
      intro={
        <RichText
          id="help.openrouter.intro"
          components={{ code: (children) => <code>{children}</code> }}
        />
      }
      everyAppIntro={t("help.openrouter.everyAppIntro")}
      secretName="OPENROUTER_API_KEY"
      steps={
        <>
          {accountStep}
          {keyStep}
          <li>
            <RichText
              id="help.openrouter.steps.save"
              components={{ code: (children) => <code>{children}</code> }}
            />
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <RichText
                  id="help.openrouter.steps.saveDocker"
                  components={{ code: (children) => <code>{children}</code> }}
                />
              </li>
              <li>{t("help.openrouter.steps.saveCloudflare")}</li>
              <li>
                <RichText
                  id="help.openrouter.steps.saveLocal"
                  components={{ code: (children) => <code>{children}</code> }}
                />
              </li>
            </ul>
          </li>
          <li>{t("help.openrouter.steps.restart")}</li>
        </>
      }
      everyAppSteps={
        <>
          {accountStep}
          {keyStep}
          <li>
            {t("help.openrouter.everyAppSteps.runCommand")}
            <CommandBlock command="pnpm everyapp secret set OPENROUTER_API_KEY" />
          </li>
          <li>{t("help.openrouter.everyAppSteps.reload")}</li>
        </>
      }
      dashboardPasteStep={t("help.openrouter.dashboardPasteStep")}
      terminalPromptHint={t("help.openrouter.terminalPromptHint")}
    />
  );
}
