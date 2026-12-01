import { queryOptions } from "@tanstack/react-query";
import type { tSync } from "@/client/i18n";
import { queryClient } from "@/client/tanstack-db";
import { listSamSessions } from "@/serverFunctions/sam";

// Matches the untitled default in src/db/sam.schema.ts / SamChatAgent.ts.
export function localizeSamSessionTitle(
  title: string,
  t: typeof tSync,
): string {
  return title === "New chat" ? t("sam.sidebar.newChat") : title;
}

export const samSessionsQueryOptions = (projectId: string) =>
  queryOptions({
    queryKey: ["samSessions", projectId],
    queryFn: () => listSamSessions({ data: { projectId } }),
  });

export function invalidateSamSessions(projectId: string) {
  return queryClient.invalidateQueries({
    queryKey: samSessionsQueryOptions(projectId).queryKey,
  });
}
