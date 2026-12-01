import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { SectionHeader } from "@/client/components/PageHeader";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/client/components/ui/alert-dialog";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { pluralKey, useI18n } from "@/client/i18n";
import {
  getErrorCode,
  getStandardErrorMessage,
} from "@/client/lib/error-messages";
import { signOutAndRedirect, useSession } from "@/lib/auth-client";
import {
  getAccountDeletionStatus,
  requestAccountDeletion,
} from "@/serverFunctions/account-deletion";

type Status = Awaited<ReturnType<typeof getAccountDeletionStatus>>;
type TranslateFn = ReturnType<typeof useI18n>["t"];

function blockerText(blocker: Status["blockers"][number], t: TranslateFn) {
  const others = t(
    pluralKey(
      blocker.otherMemberCount,
      "settings.deleteAccount.otherMemberOne",
      "settings.deleteAccount.otherMemberOther",
    ),
    { count: blocker.otherMemberCount },
  );
  return t("settings.deleteAccount.blocker", {
    organization: blocker.organizationName,
    others,
  });
}

function billingText(charge: Status["billingToStop"][number], t: TranslateFn) {
  const stops =
    charge.renewingPlan && charge.autoReload
      ? t("settings.deleteAccount.stopBoth")
      : charge.renewingPlan
        ? t("settings.deleteAccount.stopPlan")
        : t("settings.deleteAccount.stopAutoReload");
  return t("settings.deleteAccount.billingSummary", {
    organization: charge.organizationName,
    stops,
  });
}

function deletionErrorMessage(error: unknown, t: TranslateFn) {
  switch (getErrorCode(error)) {
    case "FORBIDDEN":
      return t("settings.deleteAccount.errors.forbidden");
    case "VALIDATION_ERROR":
      return t("settings.deleteAccount.errors.validation");
    case "CONFLICT":
      return t("settings.deleteAccount.errors.conflict");
    default:
      return getStandardErrorMessage(error);
  }
}

export function DeleteAccountSettings() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const statusQuery = useQuery({
    queryKey: ["accountDeletionStatus"],
    queryFn: () => getAccountDeletionStatus(),
    // The fresh sign-in window runs out while the page sits open.
    staleTime: 0,
  });
  const status = statusQuery.data;
  const delay = status
    ? t("settings.deleteAccount.delayDays", { days: status.deletionDelayDays })
    : t("settings.deleteAccount.delayTwoWeeks");

  return (
    <section className="space-y-3">
      <SectionHeader title={t("settings.deleteAccount.title")} />
      <p className="text-sm text-muted-foreground">
        {t("settings.deleteAccount.description", { delay })}
      </p>
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive dark:hover:bg-destructive/20"
        disabled={!status}
        onClick={() => setOpen(true)}
      >
        {t("settings.deleteAccount.title")}
      </Button>

      {open && status ? (
        status.blockers.length > 0 ? (
          <BlockedDialog status={status} onClose={() => setOpen(false)} />
        ) : !status.signedInRecently ? (
          <SignInAgainDialog onClose={() => setOpen(false)} />
        ) : (
          <DeleteAccountDialog status={status} onClose={() => setOpen(false)} />
        )
      ) : null}
    </section>
  );
}

function BlockedDialog({
  status,
  onClose,
}: {
  status: Status;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <AlertDialog open onOpenChange={(next) => !next && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("settings.deleteAccount.blockedTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription render={<div />}>
            <ul className="list-disc space-y-1 pl-5 text-left">
              {status.blockers.map((blocker) => (
                <li key={blocker.organizationName}>
                  {blockerText(blocker, t)}
                </li>
              ))}
            </ul>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.actions.close")}</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function SignInAgainDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  return (
    <AlertDialog open onOpenChange={(next) => !next && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("settings.deleteAccount.signInAgainTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("settings.deleteAccount.signInAgainDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.actions.cancel")}</AlertDialogCancel>
          <Button onClick={() => signOutAndRedirect()}>
            {t("nav.signOut")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function DeleteAccountDialog({
  status,
  onClose,
}: {
  status: Status;
  onClose: () => void;
}) {
  const { t, formatDate } = useI18n();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const [confirmEmail, setConfirmEmail] = useState("");
  const email = session?.user.email ?? "";
  const matches =
    email !== "" && confirmEmail.trim().toLowerCase() === email.toLowerCase();

  const mutation = useMutation({
    mutationFn: () => requestAccountDeletion({ data: { confirmEmail } }),
    onSuccess: ({ deleteAfter }) => {
      toast.success(
        t("settings.deleteAccount.scheduledToast", {
          date: formatDate(deleteAfter, {
            month: "long",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          }),
        }),
      );
      signOutAndRedirect();
    },
    onError: (error) => {
      toast.error(deletionErrorMessage(error, t));
      // A blocker or an expired sign-in found by the server: reopening the
      // dialog shows the explanation.
      void queryClient.invalidateQueries({
        queryKey: ["accountDeletionStatus"],
      });
      onClose();
    },
  });

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next && !mutation.isPending) onClose();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {t("settings.deleteAccount.confirmTitle")}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("settings.deleteAccount.confirmDescription")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {status.billingToStop.length > 0 ? (
          <Alert variant="warning">
            <AlertTriangle />
            <AlertTitle>
              {t("settings.deleteAccount.billingWarningTitle")}
            </AlertTitle>
            <AlertDescription>
              <ul className="list-disc space-y-1 pl-5">
                {status.billingToStop.map((charge) => (
                  <li key={charge.organizationName}>
                    {billingText(charge, t)}
                  </li>
                ))}
              </ul>
              <p className="mt-2">
                {t("settings.deleteAccount.billingWarningNote")}
              </p>
            </AlertDescription>
          </Alert>
        ) : null}
        <Input
          value={confirmEmail}
          onChange={(event) => setConfirmEmail(event.target.value)}
          placeholder={email}
          aria-label={t("settings.deleteAccount.emailAriaLabel")}
          autoComplete="off"
        />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={mutation.isPending}>
            {t("common.actions.cancel")}
          </AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={!matches}
            pending={mutation.isPending}
            onClick={() => mutation.mutate()}
          >
            {t("settings.deleteAccount.title")}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
