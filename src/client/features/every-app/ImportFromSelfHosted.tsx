import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { CopyButton } from "@/client/components/CopyButton";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Step } from "@/client/features/every-app/Step";
import { organizationContextQueryOptions } from "@/client/features/team/organizationQueries";
import { useI18n } from "@/client/i18n";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { hasOrgPermission } from "@/lib/org-permissions";
import { createEveryAppTransferCode } from "@/serverFunctions/everyAppTransfer";
import { version } from "../../../../package.json";

/**
 * The Import from self-hosted OpenSEO row in Settings → Every App, for owners
 * and admins: the transfer code a self-hosted OpenSEO pastes into its Move to
 * Every App dialog.
 */
export function ImportFromSelfHosted() {
  const { t } = useI18n();
  const { data: organization } = useQuery(organizationContextQueryOptions());
  const [open, setOpen] = useState(false);
  if (
    !organization ||
    !hasOrgPermission(organization.role, { organization: ["update"] })
  ) {
    return null;
  }
  return (
    <>
      <div className="flex items-start justify-between gap-6">
        <div>
          <p className="text-sm">{t("settings.everyApp.import.title")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("settings.everyApp.import.description")}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
          {t("settings.everyApp.import.button")}
        </Button>
      </div>
      {open ? <ImportDialog onClose={() => setOpen(false)} /> : null}
    </>
  );
}

function ImportDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const createCode = useMutation({
    mutationFn: () => createEveryAppTransferCode(),
  });
  const code = createCode.data?.code;
  // The server makes no code while another move is still sending.
  const moveRunning = createCode.data === null;
  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="grid-cols-1 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("settings.everyApp.import.title")}</DialogTitle>
          <DialogDescription>
            {t("settings.everyApp.import.dialogDescription")}
          </DialogDescription>
        </DialogHeader>
        <ol className="space-y-4">
          <Step
            number={1}
            title={t("settings.everyApp.import.step1", { version })}
          />
          <Step number={2} title={t("settings.everyApp.import.step2")}>
            {code ? (
              <>
                <div className="flex items-center gap-2">
                  <code
                    className="min-w-0 flex-1 overflow-x-auto rounded bg-muted px-2.5 py-2 font-mono text-xs whitespace-nowrap"
                    data-ph-mask
                  >
                    {code}
                  </code>
                  <CopyButton
                    value={code}
                    successMessage={t("settings.everyApp.import.codeCopied")}
                    label={t("settings.everyApp.import.copyCode")}
                    variant="ghost"
                    size="icon-sm"
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  {t("settings.everyApp.import.codeValidity")}
                </p>
              </>
            ) : (
              <Button
                variant="outline"
                disabled={createCode.isPending}
                onClick={() => createCode.mutate()}
              >
                {t("settings.everyApp.import.createCode")}
              </Button>
            )}
            {moveRunning ? (
              <p className="text-sm text-destructive" role="alert">
                {t("settings.everyApp.import.moveRunning")}
              </p>
            ) : null}
            {createCode.isError ? (
              <p className="text-sm text-destructive" role="alert">
                {getStandardErrorMessage(createCode.error)}
              </p>
            ) : null}
          </Step>
          <Step number={3} title={t("settings.everyApp.import.step3")}>
            <p className="text-sm text-muted-foreground">
              {t("settings.everyApp.import.step3Hint")}
            </p>
          </Step>
        </ol>
        <DialogFooter>
          <Button variant={code ? "default" : "ghost"} onClick={onClose}>
            {code ? t("common.actions.done") : t("common.actions.cancel")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
