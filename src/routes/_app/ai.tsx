import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { everyAppAccountQueryOptions } from "@/client/features/every-app/everyAppAccountQueries";
import { z } from "zod";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/ui/tabs";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { PageHeader } from "@/client/components/PageHeader";
import { ArrowUpRight, Info } from "lucide-react";
import { getClientAuthMode } from "@/lib/auth-mode";
import { captureClientEvent } from "@/client/lib/posthog";
import {
  agentUpdatePrompt,
  getAgentSetupPrompt,
} from "@/client/features/ai-mcp/agentSetupPrompt";
import { CopyButton } from "@/client/components/CopyButton";
import { AgentList } from "@/client/features/ai-mcp/AgentList";
import { RichText, useI18n } from "@/client/i18n";
import { pageHead } from "@/client/lib/pageHead";

const DOCS_URL = "https://openseo.so/docs/agent-setup";

const COACH_DOCS_URL = "https://openseo.so/docs/skills/seo-coach";
const LINK_CLASS =
  "text-foreground underline decoration-foreground/25 underline-offset-4 hover:decoration-foreground";
const MUTED_LINK_CLASS =
  "inline-flex items-center gap-1 text-sm text-muted-foreground underline decoration-foreground/25 underline-offset-4 hover:text-foreground";
const SKILLS = [
  ["seo-coach", "help.aiPage.skills.seoCoach"],
  ["seo-project-setup", "help.aiPage.skills.seoProjectSetup"],
  ["seo-audit", "help.aiPage.skills.seoAudit"],
  ["ai-visibility-audit", "help.aiPage.skills.aiVisibilityAudit"],
  ["ai-prompt-research", "help.aiPage.skills.aiPromptResearch"],
  ["keyword-research", "help.aiPage.skills.keywordResearch"],
  ["keyword-clustering", "help.aiPage.skills.keywordClustering"],
  ["competitive-landscape", "help.aiPage.skills.competitiveLandscape"],
  ["competitor-analysis", "help.aiPage.skills.competitorAnalysis"],
  ["link-prospecting", "help.aiPage.skills.linkProspecting"],
  ["local-seo", "help.aiPage.skills.localSeo"],
  ["seo-report", "help.aiPage.skills.seoReport"],
] as const;

const aiSearchSchema = z.object({
  // Active tab. Omitted for the default "setup" tab.
  tab: z.enum(["skills"]).optional().catch(undefined),
});

export const Route = createFileRoute("/_app/ai")({
  head: () => pageHead("nav.agentSetup"),
  validateSearch: aiSearchSchema,
  component: AiPage,
});

const everyApp = getClientAuthMode() === "everyapp";

function AiPage() {
  const { t } = useI18n();
  const { tab = "setup" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const origin = window.location.origin;
  const mcpUrl = `${origin}/mcp`;
  const prompt = getAgentSetupPrompt(origin);

  return (
    <div className="h-full overflow-auto px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-8">
      <div className="mx-auto max-w-7xl">
        <PageHeader
          title={t("nav.agentSetup")}
          description={t("help.aiPage.description")}
        />

        <Tabs
          value={tab}
          onValueChange={(value) =>
            void navigate({
              search: { tab: value === "skills" ? "skills" : undefined },
              replace: true,
            })
          }
          className="mt-8"
        >
          <TabsList variant="line">
            <TabsTrigger value="setup">
              {t("help.agentSetup.title")}
            </TabsTrigger>
            <TabsTrigger value="skills">
              {t("help.aiPage.tabs.skills")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="setup">
            {everyApp ? (
              <EveryAppAgentSetup />
            ) : (
              <>
                <div className="mt-6 space-y-5">
                  <Card size="lg">
                    <CardHeader>
                      <CardTitle>
                        <h2>{t("help.agentSetup.title")}</h2>
                      </CardTitle>
                      <CardDescription>
                        {t("help.aiPage.setupCard.description")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <AgentList />
                      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                        <CopyButton
                          variant="default"
                          size="lg"
                          value={prompt}
                          label={t("help.agentSetup.copySetupPrompt")}
                          successMessage={t(
                            "help.agentSetup.setupPromptCopied",
                          )}
                          onCopy={() =>
                            captureClientEvent("mcp:setup_prompt_copy")
                          }
                        />
                        <a
                          href={`${DOCS_URL}#set-up-your-agent`}
                          target="_blank"
                          rel="noreferrer"
                          className={MUTED_LINK_CLASS}
                        >
                          {t("help.aiPage.setupCard.instructions")}
                          <ArrowUpRight className="size-3.5" />
                        </a>
                      </div>
                    </CardContent>
                    <CardFooter className="text-muted-foreground">
                      <p>
                        <RichText
                          id="help.aiPage.coachFooter"
                          components={{
                            link: (children) => (
                              <a
                                href={COACH_DOCS_URL}
                                target="_blank"
                                rel="noreferrer"
                                className={LINK_CLASS}
                              >
                                {children}
                              </a>
                            ),
                          }}
                        />
                      </p>
                    </CardFooter>
                  </Card>

                  <Card size="lg">
                    <CardHeader>
                      <CardTitle>
                        <h2>{t("help.aiPage.updateCard.title")}</h2>
                      </CardTitle>
                      <CardDescription>
                        {t("help.aiPage.updateCard.description")}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-center gap-x-5 gap-y-3">
                      <CopyButton
                        variant="default"
                        size="lg"
                        value={agentUpdatePrompt}
                        label={t("help.aiPage.updateCard.copyPrompt")}
                        successMessage={t(
                          "help.aiPage.updateCard.promptCopied",
                        )}
                        onCopy={() =>
                          captureClientEvent("mcp:update_prompt_copy")
                        }
                      />
                      <a
                        href={`${DOCS_URL}#update-your-skills`}
                        target="_blank"
                        rel="noreferrer"
                        className={MUTED_LINK_CLASS}
                      >
                        {t("help.aiPage.updateCard.instructions")}
                        <ArrowUpRight className="size-3.5" />
                      </a>
                    </CardContent>
                  </Card>
                </div>

                {getClientAuthMode() === "cloudflare_access" ? (
                  <Alert className="mt-8">
                    <Info />
                    <AlertDescription>
                      <RichText
                        id="help.aiPage.cloudflareAccessAlert"
                        components={{
                          link: (children) => (
                            <a
                              href="https://github.com/every-app/open-seo/blob/main/docs/SELF_HOSTING_CLOUDFLARE_OPERATIONS.md#through-cloudflare-access"
                              target="_blank"
                              rel="noreferrer"
                              className="font-medium"
                            >
                              {children}
                            </a>
                          ),
                        }}
                      />
                    </AlertDescription>
                  </Alert>
                ) : null}

                <div className="mt-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-border pt-5 text-xs text-muted-foreground">
                  <span>
                    <RichText
                      id="help.aiPage.mcpServerUrl"
                      values={{ url: mcpUrl }}
                      components={{
                        code: (children) => (
                          <code className="font-mono text-foreground/80">
                            {children}
                          </code>
                        ),
                      }}
                    />
                  </span>
                  <CopyButton
                    value={mcpUrl}
                    successMessage={t("help.aiPage.mcpUrlCopied")}
                    onCopy={() => captureClientEvent("mcp:setup_url_copy")}
                  />
                </div>
              </>
            )}
          </TabsContent>
          <TabsContent value="skills">
            <section className="mt-6">
              <p className="text-sm text-muted-foreground">
                {everyApp
                  ? t("help.aiPage.skillsIntroEveryApp")
                  : t("help.aiPage.skillsIntroStandard")}
              </p>
              <ul className="mt-5 space-y-3 text-sm sm:space-y-2">
                {SKILLS.map(([name, blurbKey]) => (
                  <li
                    key={name}
                    className="flex flex-col gap-0.5 sm:flex-row sm:gap-3"
                  >
                    <a
                      href={`https://openseo.so/docs/skills/${name}`}
                      target="_blank"
                      rel="noreferrer"
                      className={`shrink-0 font-mono text-[13px] sm:w-48 ${LINK_CLASS}`}
                    >
                      /{name}
                    </a>
                    <span className="text-muted-foreground">{t(blurbKey)}</span>
                  </li>
                ))}
              </ul>
            </section>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

const EVERY_APP_SKILLS_COMMAND = "npx skills add every-app/open-seo";

/**
 * Behind Every App the agent connects to the gateway's MCP address, which
 * covers every app on it; OpenSEO serves no MCP of its own here. The skills
 * install on their own.
 */
function EveryAppAgentSetup() {
  const { t } = useI18n();
  const gatewayUrl = useQuery(everyAppAccountQueryOptions()).data?.gatewayUrl;
  return (
    <div className="mt-6 space-y-5">
      <Card size="lg">
        <CardHeader>
          <CardTitle>
            <h2>{t("help.aiPage.everyApp.connectTitle")}</h2>
          </CardTitle>
          <CardDescription>
            {t("help.aiPage.everyApp.connectDescription")}
          </CardDescription>
        </CardHeader>
        {gatewayUrl ? (
          <CardContent className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <code className="font-mono text-sm">{gatewayUrl}/mcp</code>
            <CopyButton
              value={`${gatewayUrl}/mcp`}
              successMessage={t("help.aiPage.mcpUrlCopied")}
            />
          </CardContent>
        ) : null}
      </Card>

      <Card size="lg">
        <CardHeader>
          <CardTitle>
            <h2>{t("help.aiPage.everyApp.installSkillsTitle")}</h2>
          </CardTitle>
          <CardDescription>
            {t("help.aiPage.everyApp.installSkillsDescription")}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <code className="font-mono text-sm">{EVERY_APP_SKILLS_COMMAND}</code>
          <CopyButton
            value={EVERY_APP_SKILLS_COMMAND}
            successMessage={t("help.secret.commandCopied")}
          />
        </CardContent>
        <CardFooter className="text-muted-foreground">
          <p>
            <RichText
              id="help.aiPage.coachFooter"
              components={{
                link: (children) => (
                  <a
                    href={COACH_DOCS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className={LINK_CLASS}
                  >
                    {children}
                  </a>
                ),
              }}
            />
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
