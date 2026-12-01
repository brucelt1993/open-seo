import { ExternalLink, MessageSquare, RefreshCw } from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { useI18n } from "@/client/i18n/core";
import { safeHttpUrl } from "@/shared/safe-url";
import type { SearchConsoleData } from "@/shared/mcp-contracts";
import type { WidgetHost } from "./host";

export function SearchConsoleConnection({
  host,
  data,
}: {
  host: WidgetHost;
  data: SearchConsoleData;
}) {
  const { t } = useI18n();
  const input = host.snapshot!.context.arguments;
  const busy = host.busy;
  const conversation = host.conversation;
  const connectUrl = safeHttpUrl(data.connectUrl);
  const setupUrl = safeHttpUrl(data.setupDocsUrl);
  const connection = data.reason === "not_connected" || data.connectionRequired;
  return (
    <section className="space-y-4 rounded-xl border border-border bg-card p-5">
      <div>
        <h1 className="text-xl font-semibold">
          {setupUrl
            ? t("widgets.searchConsoleConnection.setupTitle")
            : connection
              ? t("widgets.searchConsoleConnection.connectTitle")
              : t("widgets.searchConsoleConnection.errorTitle")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {setupUrl
            ? t("widgets.searchConsoleConnection.setupDescription")
            : connection
              ? t("widgets.searchConsoleConnection.connectDescription")
              : host.snapshot?.text}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {(connectUrl || setupUrl) && (
          <Button
            disabled={busy}
            onClick={() => host.open((setupUrl ?? connectUrl)!)}
          >
            {setupUrl
              ? t("widgets.searchConsoleConnection.setupInstructions")
              : connection
                ? t("widgets.searchConsoleConnection.connectInOpenSeo")
                : t("widgets.searchConsoleConnection.checkInOpenSeo")}
            <ExternalLink />
          </Button>
        )}
        <Button
          variant="outline"
          pending={busy}
          onClick={() => host.call(host.snapshot!.context)}
        >
          <RefreshCw />
          {connection
            ? t("widgets.searchConsoleConnection.checkConnection")
            : t("widgets.searchConsoleConnection.tryAgain")}
        </Button>
      </div>
      {conversation && (
        <div className="border-t border-border pt-4">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() =>
              conversation.ask(
                t("widgets.searchConsoleConnection.researchPrompt"),
                { projectId: input.projectId },
              )
            }
          >
            <MessageSquare />
            {t("widgets.searchConsoleConnection.researchInstead")}
          </Button>
        </div>
      )}
    </section>
  );
}
