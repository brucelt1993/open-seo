import { Button } from "@/client/components/ui/button";
import { pluralKey, useI18n } from "@/client/i18n";
import { accountLabel } from "./GoogleAccounts";
import type { GooglePickerAccount } from "./GooglePropertyPicker";

export function GscPropertySetupHelp({
  accounts,
  loading,
  busy,
  linking,
  onRetry,
  onReconnect,
}: {
  accounts: GooglePickerAccount[];
  loading: boolean;
  busy: boolean;
  linking: boolean;
  onRetry: () => void;
  onReconnect: () => void;
}) {
  const { t } = useI18n();
  return (
    <>
      <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4 text-sm">
        <h2 className="font-semibold">{t("integrations.gscHelp.title")}</h2>
        <p className="break-words text-muted-foreground">
          {t("integrations.gscHelp.checkedAccounts", {
            accounts: accounts
              .map((account) => accountLabel(account))
              .join(", "),
          })}
        </p>
        <p className="text-muted-foreground">
          {t(
            pluralKey(
              accounts.length,
              "integrations.gscHelp.grantAccessOne",
              "integrations.gscHelp.grantAccessOther",
            ),
          )}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            {t("integrations.gscHelp.openSearchConsole")}
          </a>
          <a
            href="https://openseo.so/blogs/google-search-console-setup"
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            {t("integrations.gscHelp.setupGuide")}
          </a>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={loading || busy}
        >
          {loading
            ? t("integrations.gscHelp.refreshing")
            : t("common.actions.refresh")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={onReconnect}
          disabled={loading || busy}
          pending={linking}
        >
          {linking
            ? t("integrations.google.openingGoogle")
            : t("integrations.gscHelp.useDifferentAccount")}
        </Button>
      </div>
    </>
  );
}

export function hasNoGscWebsites(
  accounts: GooglePickerAccount[],
  loading: boolean,
  error: boolean,
) {
  return (
    !loading &&
    !error &&
    accounts.length > 0 &&
    accounts.every(
      (account) =>
        !account.requiresReconnect &&
        !account.unavailable &&
        account.properties.length === 0,
    )
  );
}
