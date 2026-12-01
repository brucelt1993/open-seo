import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Unplug } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/client/components/ConfirmDialog";
import { SectionHeader } from "@/client/components/PageHeader";
import { QueryState } from "@/client/components/QueryState";
import { RowActionsMenu } from "@/client/components/RowActionsMenu";
import { DropdownMenuItem } from "@/client/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { useOrganizations } from "@/client/features/settings/useOrganizations";
import { useI18n } from "@/client/i18n";
import { captureClientEvent } from "@/client/lib/posthog";
import {
  listMcpConnections,
  revokeMcpConnection,
} from "@/serverFunctions/mcp-connections";

type McpConnection = Awaited<ReturnType<typeof listMcpConnections>>[number];

export function McpConnectionsSettings() {
  const { t, formatDate } = useI18n();
  const queryClient = useQueryClient();
  const [disconnecting, setDisconnecting] = useState<McpConnection | null>(
    null,
  );
  const { hasMultiple: showOrganization, organizationName } =
    useOrganizations();

  const connectionsQuery = useQuery({
    queryKey: ["mcpConnections"],
    queryFn: () => listMcpConnections(),
  });

  const disconnectMutation = useMutation({
    mutationFn: (connection: McpConnection) =>
      revokeMcpConnection({
        data:
          connection.kind === "oauth"
            ? { kind: "oauth", grantId: connection.id }
            : {
                kind: "stripe",
                organizationId: connection.organizationId,
                stripeAccountId: connection.stripeAccountId,
              },
      }),
    onSuccess: (_, connection) => {
      captureClientEvent("mcp:connection_revoked", { kind: connection.kind });
      toast.success(t("settings.mcpConnections.disconnected"));
      setDisconnecting(null);
      void queryClient.invalidateQueries({ queryKey: ["mcpConnections"] });
    },
  });

  return (
    <section className="space-y-3">
      <SectionHeader title={t("settings.mcpConnections.title")} />
      <p className="text-sm">{t("settings.mcpConnections.description")}</p>

      <QueryState
        query={connectionsQuery}
        errorFallback={t("settings.mcpConnections.loadError")}
      >
        {(connections) =>
          connections.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("settings.mcpConnections.empty")}
            </p>
          ) : (
            <TableCard>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      {t("settings.mcpConnections.columns.client")}
                    </TableHead>
                    {showOrganization ? (
                      <TableHead>{t("nav.organization")}</TableHead>
                    ) : null}
                    <TableHead>
                      {t("settings.mcpConnections.columns.connected")}
                    </TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {connections.map((connection) => (
                    <TableRow key={connection.id}>
                      <TableCell className="max-w-[220px] truncate font-medium">
                        {connection.clientName}
                      </TableCell>
                      {showOrganization ? (
                        <TableCell className="text-xs text-muted-foreground">
                          {organizationName(connection.organizationId) ?? "—"}
                        </TableCell>
                      ) : null}
                      <TableCell className="text-xs text-muted-foreground">
                        {formatDate(connection.createdAt)}
                      </TableCell>
                      <TableCell>
                        <RowActionsMenu
                          label={t("settings.common.actionsFor", {
                            name: connection.clientName,
                          })}
                        >
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDisconnecting(connection)}
                          >
                            <Unplug />
                            {t("settings.mcpConnections.disconnect")}
                          </DropdownMenuItem>
                        </RowActionsMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableCard>
          )
        }
      </QueryState>

      {disconnecting ? (
        <ConfirmDialog
          title={t("settings.mcpConnections.confirmTitle", {
            name: disconnecting.clientName,
          })}
          confirmLabel={t("settings.mcpConnections.disconnect")}
          destructive
          pending={disconnectMutation.isPending}
          onClose={() => setDisconnecting(null)}
          onConfirm={() => disconnectMutation.mutate(disconnecting)}
        >
          {disconnecting.kind === "oauth"
            ? t("settings.mcpConnections.confirmOAuth")
            : t("settings.mcpConnections.confirmStripe")}
        </ConfirmDialog>
      ) : null}
    </section>
  );
}
