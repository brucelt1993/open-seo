import { useQuery } from "@tanstack/react-query";
import { useI18n } from "@/client/i18n";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { isHostedClientAuthMode } from "@/lib/auth-mode";
import { getSamAccessSetupStatus } from "@/serverFunctions/samAccess";

// Matches OPENROUTER_KEY_MISSING_MESSAGE in src/serverFunctions/samAccess.ts.
const OPENROUTER_KEY_MISSING_MESSAGE =
  "OPENROUTER_API_KEY is not set for this deployment yet. Add it to your environment, restart OpenSEO, then confirm here.";

// Fails closed: the chat only renders once the check confirms the OpenRouter
// key is set. A failed check is an error with retry, not the key-missing gate.
type SamAccess =
  | { status: "ready" }
  | { status: "checking" }
  | {
      status: "error";
      error: unknown;
      isRetrying: boolean;
      onRetry: () => void;
    }
  | {
      status: "setup";
      errorMessage: string | null;
      isRefetching: boolean;
      onRetry: () => void;
    };

export function useSamAccess(projectId: string): SamAccess {
  const { t } = useI18n();
  // Hosted deployments always have OPENROUTER_API_KEY provisioned (the server
  // function short-circuits to enabled), so skip the round-trip entirely.
  const isHosted = isHostedClientAuthMode();

  const { data, error, isFetching, isRefetching, refetch } = useQuery({
    queryKey: ["samAccessStatus", projectId],
    queryFn: () => getSamAccessSetupStatus({ data: { projectId } }),
    enabled: !isHosted,
    refetchOnWindowFocus: false,
    staleTime: 60 * 1000,
  });

  const onRetry = () => void refetch();

  if (isHosted) return { status: "ready" };
  if (data === undefined) {
    return error
      ? { status: "error", error, isRetrying: isFetching, onRetry }
      : { status: "checking" };
  }
  if (data.enabled) return { status: "ready" };
  const serverErrorMessage =
    data.errorMessage === OPENROUTER_KEY_MISSING_MESSAGE
      ? t("sam.setupGate.missingKeyAlert")
      : data.errorMessage;
  return {
    status: "setup",
    errorMessage:
      serverErrorMessage ??
      (error
        ? getStandardErrorMessage(error, t("sam.access.loadError"))
        : null),
    isRefetching,
    onRetry,
  };
}
