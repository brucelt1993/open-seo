import { createFileRoute } from "@tanstack/react-router";
import { Link2, ListPlus, MessagesSquare } from "lucide-react";
import { z } from "zod";
import { PromptResearchPage } from "@/client/features/ai-visibility/PromptResearchPage";
import { PromptTrackingWithoutUpgradeButton } from "@/client/features/ai-visibility/shared";
import { PaidPlanGate } from "@/client/features/billing/PaidPlanGate";
import { useI18n } from "@/client/i18n";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute(
  "/_app/p/$projectId/ai-visibility/research",
)({
  head: () => pageHead("nav.promptResearch"),
  validateSearch: z.object({ q: z.string().trim().max(100).optional() }),
  component: AiResearchRoute,
});

function AiResearchRoute() {
  const { t } = useI18n();
  const { projectId } = Route.useParams();
  const { q } = Route.useSearch();
  const features = [
    {
      icon: MessagesSquare,
      title: t("aiVisibilitySetup.research.gate.bullets.questions.title"),
      body: t("aiVisibilitySetup.research.gate.bullets.questions.body"),
    },
    {
      icon: Link2,
      title: t("aiVisibilitySetup.research.gate.bullets.cited.title"),
      body: t("aiVisibilitySetup.research.gate.bullets.cited.body"),
    },
    {
      icon: ListPlus,
      title: t("aiVisibilitySetup.research.gate.bullets.track.title"),
      body: t("aiVisibilitySetup.research.gate.bullets.track.body"),
    },
  ];
  return (
    <PaidPlanGate
      feature={t("nav.promptResearch")}
      description={t("aiVisibilitySetup.research.gate.description")}
      features={features}
      alternative={<PromptTrackingWithoutUpgradeButton projectId={projectId} />}
    >
      <PromptResearchPage key={projectId} projectId={projectId} keyword={q} />
    </PaidPlanGate>
  );
}
