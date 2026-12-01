import {
  Bot,
  ClipboardCheck,
  FolderPlus,
  Globe,
  Lightbulb,
  Sparkles,
  Users,
} from "lucide-react";
import type { TranslationKey } from "@/client/i18n";
import type { DashboardActivation } from "@/server/features/dashboard/services/DashboardService";
import type { DashboardSetupStep } from "@/types/schemas/dashboard";

export const setupSteps = [
  {
    id: "competitor",
    labelKey: "dashboard.steps.competitor.label",
    detailKey: "dashboard.steps.competitor.detail",
    icon: Globe,
    skipLabelKey: "dashboard.steps.competitor.skip",
  },
  {
    id: "keywords",
    labelKey: "dashboard.steps.keywords.label",
    detailKey: "dashboard.steps.keywords.detail",
    icon: Lightbulb,
    skipLabelKey: "dashboard.steps.keywords.skip",
  },
  {
    id: "audit",
    labelKey: "dashboard.steps.audit.label",
    detailKey: "dashboard.steps.audit.detail",
    icon: ClipboardCheck,
    skipLabelKey: "dashboard.steps.audit.skip",
  },
  {
    id: "mcp",
    labelKey: "dashboard.steps.mcp.label",
    detailKey: "dashboard.steps.mcp.detail",
    icon: Bot,
    skipLabelKey: "dashboard.steps.mcp.skip",
  },
  {
    id: "skills",
    labelKey: "dashboard.steps.skills.label",
    detailKey: "dashboard.steps.skills.detail",
    icon: Sparkles,
    skipLabelKey: "dashboard.steps.skills.skip",
  },
  {
    id: "team",
    labelKey: "dashboard.steps.team.label",
    detailKey: "dashboard.steps.team.detail",
    icon: Users,
    skipLabelKey: "dashboard.steps.team.skip",
  },
  {
    id: "project",
    labelKey: "dashboard.steps.project.label",
    detailKey: "dashboard.steps.project.detail",
    icon: FolderPlus,
    skipLabelKey: "dashboard.steps.project.skip",
  },
] as const satisfies readonly {
  id: DashboardSetupStep;
  labelKey: TranslationKey;
  detailKey: TranslationKey;
  icon: typeof Globe;
  skipLabelKey: TranslationKey;
}[];

export function isAgentConnected(activation: DashboardActivation) {
  return (
    activation.mcp.authorizedAt !== null ||
    activation.mcp.firstToolCallAt !== null
  );
}

export function getVisibleSteps(
  activation: DashboardActivation,
  includeTeam: boolean,
) {
  return setupSteps.filter((step) => {
    if (step.id === "team") return includeTeam;
    if (step.id === "skills") return isAgentConnected(activation);
    return true;
  });
}

export function getStepStatus(
  activation: DashboardActivation,
  step: DashboardSetupStep,
): "done" | "skipped" | "todo" {
  const completed: Record<DashboardSetupStep, boolean> = {
    competitor: activation.competitorResearchedAt !== null,
    keywords: activation.keywordsResearchedAt !== null,
    audit: activation.hasAudit,
    mcp: isAgentConnected(activation),
    skills: activation.hasSkillReport,
    team: activation.hasTeammate,
    project: activation.hasMultipleProjects,
  };
  if (completed[step]) return "done";
  if (!activation.dismissedSteps.includes(step)) return "todo";
  return completeWhenSkipped.has(step) ? "done" : "skipped";
}

// Skipping these marks them complete, so they never wait in "saved for later".
const completeWhenSkipped = new Set<DashboardSetupStep>([
  "skills",
  "team",
  "project",
]);
