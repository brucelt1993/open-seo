import {
  Link,
  Outlet,
  createFileRoute,
  useMatch,
} from "@tanstack/react-router";
import { AuthPageCard, AuthPageShell } from "@/client/features/auth/AuthPage";
import { useHostedAuthRouteGuard } from "@/client/features/auth/useHostedAuthRouteGuard";
import { PageLoading } from "@/client/components/Spinner";
import { Button } from "@/client/components/ui/button";
import { useI18n } from "@/client/i18n";
import { usesBetterAuthClient } from "@/lib/auth-mode";

export const Route = createFileRoute("/_authenticated")({
  component: AuthenticatedShellLayout,
});

function AuthenticatedShellLayout() {
  const { t } = useI18n();
  const authGate = useHostedAuthRouteGuard();
  const isOAuthConsent = Boolean(
    useMatch({ from: "/_authenticated/oauth-consent", shouldThrow: false }),
  );

  // MCP consent works wherever the app has its own accounts (hosted and
  // password self-hosts); every other page under this layout is hosted-only.
  const isAvailable = isOAuthConsent
    ? usesBetterAuthClient()
    : authGate.isHostedMode;
  if (!isAvailable) {
    return (
      <AuthPageShell>
        <AuthPageCard
          title={t("auth.authenticated.unavailableTitle")}
          helperText={t("auth.authenticated.unavailableHelper")}
        >
          <Button
            nativeButton={false}
            render={<Link to="/" />}
            variant="secondary"
            className="w-full"
          >
            {t("auth.links.backToOpenSeo")}
          </Button>
        </AuthPageCard>
      </AuthPageShell>
    );
  }

  if (!authGate.canRenderAuthenticatedContent) {
    return <PageLoading />;
  }

  return (
    <AuthPageShell showLanguageSwitcher={isOAuthConsent}>
      <Outlet />
    </AuthPageShell>
  );
}
