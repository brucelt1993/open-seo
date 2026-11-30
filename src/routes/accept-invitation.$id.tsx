import { useQuery } from "@tanstack/react-query";
import { Spinner } from "@/client/components/Spinner";
import { Alert, AlertDescription } from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { AuthPageCard, AuthPageShell } from "@/client/features/auth/AuthPage";
import { RichText, useI18n } from "@/client/i18n";
import { clearLastProjectId } from "@/client/lib/active-project";
import { getAuthErrorMessage } from "@/client/lib/error-messages";
import { captureClientEvent } from "@/client/lib/posthog";
import { authClient, signOutAndRedirect, useSession } from "@/lib/auth-client";
import { usesBetterAuthClient } from "@/lib/auth-mode";
import { pageHead } from "@/client/lib/pageHead";

export const Route = createFileRoute("/accept-invitation/$id")({
  head: () => pageHead("auth.acceptInvitation.pageTitle"),
  beforeLoad: () => {
    if (!usesBetterAuthClient()) {
      throw notFound();
    }
  },
  component: AcceptInvitationPage,
});

function AcceptInvitationPage() {
  const { id } = Route.useParams();
  const { data: session, isPending: isSessionPending } = useSession();

  return (
    <AuthPageShell>
      {isSessionPending ? (
        <Spinner />
      ) : session?.user ? (
        <InvitationCard invitationId={id} userEmail={session.user.email} />
      ) : (
        <SignedOutInvitationCard invitationId={id} />
      )}
    </AuthPageShell>
  );
}

// getInvitation requires a session matching the invited email, so a
// logged-out visitor gets a generic shell — no invitation details are
// exposed pre-auth by design.
function SignedOutInvitationCard({ invitationId }: { invitationId: string }) {
  const { t } = useI18n();
  const redirect = `/accept-invitation/${invitationId}`;

  return (
    <AuthPageCard title={t("auth.acceptInvitation.invitedTitle")}>
      <p className="text-sm text-muted-foreground">
        {t("auth.acceptInvitation.invitedBody")}
      </p>
      <div className="space-y-2">
        <Button
          nativeButton={false}
          render={<Link to="/sign-up" search={{ redirect }} />}
          variant="secondary"
          className="w-full"
        >
          {t("auth.signIn.createAccount")}
        </Button>
        <Button
          nativeButton={false}
          render={<Link to="/sign-in" search={{ redirect }} />}
          variant="ghost"
          className="w-full"
        >
          {t("nav.signIn")}
        </Button>
      </div>
    </AuthPageCard>
  );
}

function InvitationCard({
  invitationId,
  userEmail,
}: {
  invitationId: string;
  userEmail: string;
}) {
  const { t } = useI18n();
  const [pendingAction, setPendingAction] = useState<
    "accept" | "decline" | null
  >(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [declined, setDeclined] = useState(false);

  const invitationQuery = useQuery({
    queryKey: ["invitation", invitationId],
    queryFn: async () => {
      const result = await authClient.organization.getInvitation({
        query: { id: invitationId },
      });
      if (result.error) {
        throw new Error(
          getAuthErrorMessage(
            result.error,
            t("auth.acceptInvitation.errors.notFound"),
          ),
        );
      }
      return result.data;
    },
    retry: false,
  });

  async function handleAccept() {
    setActionError(null);
    setPendingAction("accept");
    try {
      const accepted = await authClient.organization.acceptInvitation({
        invitationId,
      });
      if (accepted.error) {
        setActionError(
          getAuthErrorMessage(
            accepted.error,
            t("auth.acceptInvitation.errors.acceptFailed"),
          ),
        );
        setPendingAction(null);
        return;
      }

      // Accepting updates the session row but not the session cookie cache;
      // setActive refreshes the cookie so the app opens in the joined org
      // immediately instead of after the cache expires. The invitation is
      // already accepted here, so a failed refresh must not report otherwise.
      await authClient.organization
        .setActive({
          organizationId: accepted.data.invitation.organizationId,
        })
        .catch(() => undefined);
      captureClientEvent("team:invitation_accept");
      // Full navigation: every cached query in this tab, and the remembered
      // project, belong to the old workspace.
      clearLastProjectId();
      window.location.assign("/");
    } catch {
      setActionError(t("auth.acceptInvitation.errors.acceptUnavailable"));
      setPendingAction(null);
    }
  }

  async function handleDecline() {
    setActionError(null);
    setPendingAction("decline");
    try {
      const result = await authClient.organization.rejectInvitation({
        invitationId,
      });
      if (result.error) {
        setActionError(
          getAuthErrorMessage(
            result.error,
            t("auth.acceptInvitation.errors.declineFailed"),
          ),
        );
        setPendingAction(null);
        return;
      }
      captureClientEvent("team:invitation_decline");
      setDeclined(true);
    } catch {
      setActionError(t("auth.acceptInvitation.errors.declineUnavailable"));
      setPendingAction(null);
    }
  }

  if (invitationQuery.isPending) {
    return (
      <AuthPageCard title={t("auth.acceptInvitation.checkingTitle")}>
        <div className="flex justify-center py-4">
          <Spinner />
        </div>
      </AuthPageCard>
    );
  }

  if (invitationQuery.isError) {
    return (
      <AuthPageCard title={t("auth.acceptInvitation.unavailableTitle")}>
        <p className="text-sm text-muted-foreground">
          <RichText
            id="auth.acceptInvitation.unavailableCurrentAccount"
            values={{ email: userEmail }}
            components={{
              email: (children) => (
                <span className="font-medium" data-ph-mask>
                  {children}
                </span>
              ),
            }}
          />
        </p>
        <p className="text-sm text-muted-foreground">
          {t("auth.acceptInvitation.unavailableHint")}
        </p>
        <div className="space-y-2">
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => {
              // Signs out, then lands on sign-in with a redirect back to this
              // invitation (staying signed in would bounce straight back here).
              signOutAndRedirect();
            }}
          >
            {t("auth.acceptInvitation.useDifferentAccount")}
          </Button>
          <Button
            nativeButton={false}
            render={<Link to="/" />}
            variant="ghost"
            className="w-full"
          >
            {t("auth.acceptInvitation.goToDashboard")}
          </Button>
        </div>
      </AuthPageCard>
    );
  }

  if (declined) {
    return (
      <AuthPageCard title={t("auth.acceptInvitation.declinedTitle")}>
        <p className="text-sm text-muted-foreground">
          <RichText
            id="auth.acceptInvitation.declinedBody"
            values={{
              organizationName: invitationQuery.data.organizationName,
            }}
            components={{
              org: (children) => (
                <span className="font-medium">{children}</span>
              ),
            }}
          />
        </p>
        <Button
          nativeButton={false}
          render={<Link to="/" />}
          variant="ghost"
          className="w-full"
        >
          {t("auth.acceptInvitation.goToDashboard")}
        </Button>
      </AuthPageCard>
    );
  }

  return (
    <AuthPageCard title={t("auth.acceptInvitation.joinTitle")}>
      <p className="text-sm text-muted-foreground">
        <RichText
          id="auth.acceptInvitation.joinBody"
          values={{
            inviterEmail: invitationQuery.data.inviterEmail,
            organizationName: invitationQuery.data.organizationName,
          }}
          components={{
            inviter: (children) => (
              <span className="font-medium" data-ph-mask>
                {children}
              </span>
            ),
            org: (children) => <span className="font-medium">{children}</span>,
          }}
        />
      </p>
      {actionError ? (
        <Alert variant="destructive">
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      ) : null}
      <div className="space-y-2">
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          pending={pendingAction === "accept"}
          disabled={pendingAction !== null}
          onClick={() => void handleAccept()}
        >
          {pendingAction === "accept"
            ? t("auth.acceptInvitation.accepting")
            : t("auth.acceptInvitation.accept")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="w-full"
          pending={pendingAction === "decline"}
          disabled={pendingAction !== null}
          onClick={() => void handleDecline()}
        >
          {pendingAction === "decline"
            ? t("auth.acceptInvitation.declining")
            : t("auth.acceptInvitation.decline")}
        </Button>
      </div>
    </AuthPageCard>
  );
}
