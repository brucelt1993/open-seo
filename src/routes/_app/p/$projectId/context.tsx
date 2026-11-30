import { createFileRoute } from "@tanstack/react-router";
import { ProjectPageHeader } from "@/client/features/projects/ProjectPageHeader";
import { ProjectContextPage } from "@/client/features/projects/project-context/ProjectContextPage";
import { useI18n } from "@/client/i18n";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/_app/p/$projectId/context")({
  head: () => pageHead("nav.context"),
  component: ProjectContextRoute,
});

function ProjectContextRoute() {
  const { t } = useI18n();
  const { projectId } = Route.useParams();
  return (
    <div className="h-full overflow-auto px-4 py-4 pb-24 md:px-6 md:py-6 md:pb-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <ProjectPageHeader projectId={projectId} title={t("nav.context")} />

        <ProjectContextPage projectId={projectId} />
      </div>
    </div>
  );
}
