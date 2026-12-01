import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ONE_CLICK_INSTALLS } from "@/client/features/ai-mcp/agentInstalls";
import { getAgentSetupPrompt } from "@/client/features/ai-mcp/agentSetupPrompt";
import { AgentSetupPanel } from "@/client/features/ai-mcp/AgentSetupPanel";
import { CopyButton } from "@/client/components/CopyButton";
import { CreateProjectModal } from "@/client/features/projects/CreateProjectModal";
import { InviteTeammateModal } from "@/client/features/team/InviteTeammateModal";
import { PermissionHint } from "@/client/components/PermissionHint";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/client/components/ui/collapsible";
import { organizationContextQueryOptions } from "@/client/features/team/organizationQueries";
import { RichText, useI18n } from "@/client/i18n";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { captureClientEvent } from "@/client/lib/posthog";
import { usesBetterAuthClient } from "@/lib/auth-mode";
import { hasOrgPermission } from "@/lib/org-permissions";
import { listMcpConnections } from "@/serverFunctions/mcp-connections";
import type { DashboardSetupStep } from "@/types/schemas/dashboard";
import { parseResearchTarget } from "@/shared/researchScope";

export function DashboardSetupAction({
  step,
  projectId,
  domain,
  onComplete,
}: {
  step: DashboardSetupStep;
  projectId: string;
  domain: string | null;
  onComplete: () => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const org = useQuery(organizationContextQueryOptions());
  const validateTarget = (value: string) => validateDomain(value, t);
  // Research steps open the page with the user's input already applied, so
  // the research runs on arrival and completes the step.
  if (step === "competitor")
    return (
      <StepInputForm
        description={t("dashboard.setup.competitor.description")}
        label={t("dashboard.setup.competitor.label")}
        placeholder={t("dashboard.setup.competitor.placeholder")}
        submitLabel={t("dashboard.setup.competitor.submit")}
        validate={validateTarget}
        onSubmit={(value) => {
          onComplete();
          void navigate({
            to: "/p/$projectId/domain",
            params: { projectId },
            search: { domain: parseDomain(value) },
          });
        }}
      />
    );
  if (step === "keywords")
    return (
      <StepInputForm
        description={t("dashboard.setup.keywords.description")}
        label={t("dashboard.setup.keywords.label")}
        placeholder={t("dashboard.setup.keywords.placeholder")}
        submitLabel={t("dashboard.setup.keywords.submit")}
        validate={(value) =>
          value.trim() ? undefined : t("dashboard.setup.keywords.required")
        }
        onSubmit={(value) => {
          onComplete();
          void navigate({
            to: "/p/$projectId/keywords",
            params: { projectId },
            search: { q: value.trim() },
          });
        }}
      />
    );
  if (step === "audit")
    return (
      <StepInputForm
        description={t("dashboard.setup.audit.description")}
        label={t("dashboard.setup.audit.label")}
        placeholder={t("dashboard.setup.audit.placeholder")}
        defaultValue={domain ? `https://${domain}` : ""}
        submitLabel={t("dashboard.setup.audit.submit")}
        validate={validateTarget}
        onSubmit={(value) => {
          onComplete();
          void navigate({
            to: "/p/$projectId/audit",
            params: { projectId },
            search: { url: value.trim() },
          });
        }}
      />
    );
  if (step === "mcp")
    return (
      <div className="max-w-2xl space-y-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("help.agentSetup.panelDescription")}
        </p>
        <AgentSetupPanel
          prompt={getAgentSetupPrompt(
            typeof window === "undefined"
              ? "https://app.openseo.so"
              : window.location.origin,
          )}
          onCopy={() =>
            captureClientEvent("onboarding:setup_prompt_copy", {
              source: "dashboard",
            })
          }
        />
      </div>
    );
  if (step === "skills") return <DashboardSkillsAction domain={domain} />;

  const canManage =
    org.data &&
    hasOrgPermission(
      org.data.role,
      step === "project" ? { project: ["create"] } : { invitation: ["create"] },
    );
  if (!canManage)
    return org.isPending ? (
      <p className="text-sm text-muted-foreground">
        {t("dashboard.setup.checkingPermissions")}
      </p>
    ) : org.isError ? (
      <p className="text-sm text-muted-foreground">
        {getStandardErrorMessage(org.error)}
      </p>
    ) : (
      <PermissionHint action={t("dashboard.setup.permissionAction")} />
    );
  if (step === "project") {
    const projectPrompt = t("dashboard.setup.project.prompt");
    return (
      <div className="space-y-4">
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t("dashboard.setup.project.description")}
        </p>
        <Button onClick={() => setShowModal(true)}>
          {t("dashboard.setup.project.createButton")}
        </Button>
        <Collapsible className="rounded-lg border border-border p-4">
          <CollapsibleTrigger className="cursor-pointer text-sm font-medium">
            {t("dashboard.setup.project.agentTrigger")}
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-3">
            <p className="text-sm text-muted-foreground">
              <RichText
                id="dashboard.setup.project.agentHint"
                components={{
                  link: (children) => (
                    <Link
                      to="/ai"
                      className="text-primary underline-offset-4 hover:underline"
                    >
                      {children}
                    </Link>
                  ),
                }}
              />
            </p>
            <pre className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-muted-foreground">
              {projectPrompt}
            </pre>
            <CopyButton
              value={projectPrompt}
              label={t("dashboard.setup.project.copyPrompt")}
              successMessage={t("dashboard.setup.project.promptCopied")}
            />
          </CollapsibleContent>
        </Collapsible>
        {showModal && (
          <CreateProjectModal onClose={() => setShowModal(false)} />
        )}
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {t("dashboard.setup.team.description")}
      </p>
      <Button onClick={() => setShowModal(true)}>
        {t("dashboard.setup.team.inviteButton")}
      </Button>
      {showModal && (
        <InviteTeammateModal
          onClose={() => setShowModal(false)}
          onInvited={() => {
            void queryClient.invalidateQueries({
              queryKey: ["organization-team"],
            });
            void queryClient.invalidateQueries({
              queryKey: ["dashboardActivation"],
            });
          }}
        />
      )}
    </div>
  );
}

function DashboardSkillsAction({ domain }: { domain: string | null }) {
  const { t } = useI18n();
  const connections = useQuery({
    queryKey: ["mcpConnections"],
    queryFn: () => listMcpConnections(),
    enabled: usesBetterAuthClient(),
  });
  const grants = connections.data ?? [];
  const chats = ONE_CLICK_INSTALLS.filter(({ agent }) =>
    grants.some((grant) => grant.webChat === agent),
  );
  const prompt = domain
    ? t("dashboard.setup.skills.promptWithDomain", { domain })
    : t("dashboard.setup.skills.prompt");

  return (
    <div className="max-w-2xl space-y-4">
      <p className="text-sm leading-relaxed text-muted-foreground">
        {chats.length > 0
          ? t("dashboard.setup.skills.descriptionWithChat")
          : t("dashboard.setup.skills.descriptionCopyOnly")}
      </p>
      <pre className="whitespace-pre-wrap break-words rounded-lg border border-border bg-background/25 p-3.5 font-sans text-sm leading-relaxed text-muted-foreground">
        {prompt}
      </pre>
      <div className="flex flex-wrap items-center gap-2">
        {chats.map(({ agent, name, newChatUrl, Icon }) => (
          <Button
            key={agent}
            variant={chats.length === 1 ? "default" : "outline"}
            nativeButton={false}
            render={
              <a href={newChatUrl(prompt)} target="_blank" rel="noreferrer" />
            }
            onClick={() =>
              captureClientEvent("dashboard:skills_open_in_agent_click", {
                agent,
              })
            }
          >
            <Icon data-icon="inline-start" />
            {t("dashboard.agentCard.openIn", { name })}
          </Button>
        ))}
        <CopyButton
          value={prompt}
          label={t("dashboard.agentCard.copyPrompt")}
          successMessage={t("dashboard.agentCard.promptCopied")}
          variant={chats.length === 0 ? "default" : "outline"}
          size="default"
          onCopy={() => captureClientEvent("dashboard:skills_prompt_copy")}
        />
        <Link
          to="/ai"
          search={{ tab: "skills" }}
          className="ml-1 text-sm text-muted-foreground hover:text-foreground"
        >
          {t("dashboard.setup.skills.browseSkills")}
        </Link>
      </div>
    </div>
  );
}

function validateDomain(
  value: string,
  t: ReturnType<typeof useI18n>["t"],
): string | undefined {
  const parsed = parseResearchTarget(value);
  if (parsed.ok) return undefined;
  switch (parsed.message) {
    case "Enter a domain or URL":
      return t("dashboard.setup.validation.domainRequired");
    case "URLs with embedded credentials are not supported":
      return t("dashboard.setup.validation.embeddedCredentials");
    default:
      return t("dashboard.setup.validation.invalidDomain");
  }
}

function parseDomain(value: string) {
  const parsed = parseResearchTarget(value);
  return parsed.ok ? parsed.target.hostname : value.trim();
}

function StepInputForm({
  description,
  label,
  placeholder,
  defaultValue = "",
  submitLabel,
  validate,
  onSubmit,
}: {
  description: string;
  label: string;
  placeholder: string;
  defaultValue?: string;
  submitLabel: string;
  validate: (value: string) => string | undefined;
  onSubmit: (value: string) => void;
}) {
  const form = useForm({
    defaultValues: { value: defaultValue },
    onSubmit: ({ value }) => onSubmit(value.value),
  });
  return (
    <form
      className="max-w-lg space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <p className="text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      <form.Field
        name="value"
        validators={{
          // Stay quiet while the user is still typing; validate on submit, and
          // keep validating live after the first attempt.
          onChange: ({ value, fieldApi }) =>
            fieldApi.form.state.submissionAttempts > 0
              ? validate(value)
              : undefined,
        }}
      >
        {(field) => (
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium">{label}</span>
            <Input
              type="text"
              maxLength={255}
              placeholder={placeholder}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              aria-invalid={field.state.meta.errors.length > 0}
              className="h-12 px-4 md:text-base"
            />
            {field.state.meta.errors.length > 0 && (
              <span className="text-xs text-destructive">
                {field.state.meta.errors.join(", ")}
              </span>
            )}
          </label>
        )}
      </form.Field>
      <form.Subscribe selector={(state) => state.canSubmit}>
        {(canSubmit) => (
          <Button type="submit" size="lg" disabled={!canSubmit}>
            {submitLabel}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
