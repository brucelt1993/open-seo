import { useId, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CardShell } from "@/client/components/CardShell";
import { CopyButton } from "@/client/components/CopyButton";
import { QueryError } from "@/client/components/QueryState";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/client/components/ui/field";
import { Input } from "@/client/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Switch } from "@/client/components/ui/switch";
import { organizationContextQueryOptions } from "@/client/features/team/organizationQueries";
import { useI18n } from "@/client/i18n";
import { usesBetterAuthClient } from "@/lib/auth-mode";
import { hasOrgPermission } from "@/lib/org-permissions";
import { getEmbedLink, setEmbedLink } from "@/serverFunctions/embeds";
import { EmbedWidget, embedPath } from "@/shared/embeds";

const OVERVIEW = "overview";

// The overview has every widget; the others are one widget each.
const VIEW_CONFIGS: readonly {
  value: string;
  labelKey:
    | "integrations.embeds.views.overview"
    | "nav.rankTracking"
    | "integrations.embeds.views.searchConsole";
  widget?: EmbedWidget;
}[] = [
  { value: OVERVIEW, labelKey: "integrations.embeds.views.overview" },
  {
    value: EmbedWidget.Rankings,
    labelKey: "nav.rankTracking",
    widget: EmbedWidget.Rankings,
  },
  {
    value: EmbedWidget.SearchConsole,
    labelKey: "integrations.embeds.views.searchConsole",
    widget: EmbedWidget.SearchConsole,
  },
];

/**
 * The project's embed link: live, read-only views another dashboard can
 * frame. One switch covers the project; the view picker builds each URL.
 * Owners and admins only, like the integrations it publishes.
 */
export function EmbedSettings({ projectId }: { projectId: string }) {
  const org = useQuery(organizationContextQueryOptions());
  if (
    !usesBetterAuthClient() ||
    !org.data ||
    !hasOrgPermission(org.data.role, { integration: ["manage"] })
  )
    return null;
  return <EmbedSettingsCard projectId={projectId} />;
}

function EmbedSettingsCard({ projectId }: { projectId: string }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const switchId = useId();
  const [view, setView] = useState(OVERVIEW);
  const queryKey = ["embed-link", projectId];
  const linkQuery = useQuery({
    queryKey,
    queryFn: () => getEmbedLink({ data: { projectId } }),
  });
  const mutation = useMutation({
    mutationFn: (enabled: boolean) =>
      setEmbedLink({ data: { projectId, enabled } }),
    onSuccess: (link) => queryClient.setQueryData(queryKey, link),
  });
  const token = linkQuery.data?.token;
  const views = VIEW_CONFIGS.map((item) => ({
    ...item,
    label: t(item.labelKey),
  }));
  const widget = views.find((item) => item.value === view)?.widget;
  const url = token
    ? `${window.location.origin}${embedPath(token, widget)}`
    : null;

  return (
    <section id="embed-links" className="scroll-mt-6">
      <CardShell title={t("integrations.embeds.title")}>
        {linkQuery.isError ? (
          <QueryError
            error={linkQuery.error}
            fallback={t("integrations.embeds.loadError")}
            onRetry={() => void linkQuery.refetch()}
            isRetrying={linkQuery.isFetching}
          />
        ) : (
          <div className="space-y-4 text-sm">
            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor={switchId}>
                  {t("integrations.embeds.enableLabel")}
                </FieldLabel>
                <FieldDescription>
                  {token
                    ? t("integrations.embeds.enabledDescription")
                    : t("integrations.embeds.disabledDescription")}
                </FieldDescription>
              </FieldContent>
              <Switch
                id={switchId}
                checked={
                  mutation.isPending ? mutation.variables : Boolean(token)
                }
                disabled={!linkQuery.data || mutation.isPending}
                onCheckedChange={(checked) => mutation.mutate(checked)}
              />
            </Field>
            {url ? (
              <div className="flex flex-wrap items-center gap-2">
                <Select
                  items={views}
                  value={view}
                  onValueChange={(value) => value && setView(value)}
                >
                  <SelectTrigger
                    aria-label={t("integrations.embeds.viewAriaLabel")}
                    className="w-44"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {views.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  readOnly
                  value={url}
                  aria-label={t("integrations.embeds.linkAriaLabel")}
                  className="min-w-0 flex-1 font-mono text-xs"
                  onFocus={(event) => event.currentTarget.select()}
                />
                <CopyButton
                  value={url}
                  successMessage={t("integrations.embeds.linkCopied")}
                />
              </div>
            ) : null}
          </div>
        )}
      </CardShell>
    </section>
  );
}
