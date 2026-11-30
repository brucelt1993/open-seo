import { useIsMutating, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import {
  CrawlerAccessForm,
  CrawlerAccessSetupHint,
  useCrawlerAccessNeedsSetup,
  crawlerCredentialsQueryKey,
  saveCrawlerCredentialMutationKey,
} from "@/client/features/crawler-access/CrawlerAccessForm";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import type { AuditResultsData } from "@/client/features/audit/results/types";
import { useRerunAudit } from "@/client/features/audit/results/useRerunAudit";
import { extractHostname } from "@/client/features/audit/shared";
import { RichText, useI18n } from "@/client/i18n";
import { listCrawlerCredentials } from "@/serverFunctions/crawlerAccess";
import {
  SHOPIFY_CRAWLER_ACCESS_DOC_URL,
  isCrawlerAccessExpired,
} from "@/shared/crawler-access";

/**
 * Shown instead of the generic bot-protection warning when a Shopify
 * storefront blocked the crawl without rate limiting it (429s get
 * ShopifyRateLimitAlert). Shopify's own fix is a crawler-access signature the
 * merchant creates in admin, so the report asks for it first.
 *
 * The setup steps only show while the domain has no usable signature. Once
 * one is saved they collapse to a single line with the re-run button. Where
 * CRAWLER_ACCESS_SECRET is optional (Every App and self-hosts), the warning
 * says to set it first when it isn't: a signature created too early only runs
 * down its expiry.
 */
export function ShopifyCrawlWarning({
  projectId,
  audit,
}: {
  projectId: string;
  audit: AuditResultsData["audit"];
}) {
  const { locale, t, formatDate } = useI18n();
  const host = extractHostname(audit.startUrl);
  const usedCredentialId = audit.config.crawlerCredentialId;

  const credentialsQuery = useQuery({
    queryKey: crawlerCredentialsQueryKey,
    queryFn: () => listCrawlerCredentials(),
  });
  const canStoreCrawlerAccess = !useCrawlerAccessNeedsSetup(projectId);
  const setupHint = canStoreCrawlerAccess ? null : (
    <p className="text-muted-foreground">
      {t("audit.results.shopify.setupBlockedHint")}
      {locale === "en" ? " " : null}
      <CrawlerAccessSetupHint />
    </p>
  );
  // A recorded credential id names the signature this crawl used, whatever
  // else is stored for the host on another project. If that one has expired
  // since (possibly mid-crawl), expiry is the explanation. Without a recorded
  // id, an expired row for the host is why the crawl went out unsigned.
  const expiredCredential = credentialsQuery.data?.find(
    (credential) =>
      (usedCredentialId
        ? credential.id === usedCredentialId
        : credential.host === host) &&
      isCrawlerAccessExpired(credential.expiresAt),
  );
  // Several projects can hold a live signature for this host; the one this
  // crawl used decides whether the crawl was signed.
  const liveCredentials = (credentialsQuery.data ?? []).filter(
    (credential) =>
      credential.host === host && !isCrawlerAccessExpired(credential.expiresAt),
  );
  const liveCredential =
    liveCredentials.find((credential) => credential.id === usedCredentialId) ??
    liveCredentials[0];
  // A re-run started mid-save would resolve the old signature, or none.
  const isSaving =
    useIsMutating({ mutationKey: saveCrawlerCredentialMutationKey }) > 0;

  const rerunMutation = useRerunAudit({
    projectId,
    audit,
    renderJavaScript: audit.config.renderJavaScript === true,
  });

  const rerunButton = (
    <Button
      variant="outline"
      size="sm"
      pending={rerunMutation.isPending}
      disabled={isSaving}
      onClick={() => rerunMutation.mutate()}
    >
      {rerunMutation.isPending
        ? t("audit.launch.startingShort")
        : t("audit.results.rerunAudit")}
    </Button>
  );

  // Until the list loads we can't tell which state applies; don't flash the
  // setup steps at someone who already has a signature.
  if (credentialsQuery.isPending) return null;

  if (liveCredential) {
    const signedAndStillLimited = liveCredential.id === usedCredentialId;
    return (
      <Alert variant={signedAndStillLimited ? "warning" : "success"}>
        {signedAndStillLimited ? <ShieldAlert /> : <ShieldCheck />}
        <AlertDescription className="text-foreground">
          {signedAndStillLimited ? (
            <RichText
              id="audit.results.shopify.signedStillLimited"
              values={{ host }}
              components={{
                host: (children) => (
                  <span className="font-mono">{children}</span>
                ),
                link: (children) => (
                  <Link
                    to="/p/$projectId/settings/integrations"
                    params={{ projectId }}
                  >
                    {children}
                  </Link>
                ),
              }}
            />
          ) : (
            <RichText
              id="audit.results.shopify.credentialSaved"
              values={{ host }}
              components={{
                host: (children) => (
                  <span className="font-mono">{children}</span>
                ),
              }}
            />
          )}
        </AlertDescription>
        <div className="col-start-2 mt-2">{rerunButton}</div>
      </Alert>
    );
  }

  return (
    <Alert variant="warning">
      <ShieldAlert />
      <div className="min-w-0 space-y-3">
        {expiredCredential?.expiresAt ? (
          <>
            <AlertTitle>{t("audit.results.shopify.expiredTitle")}</AlertTitle>
            {setupHint}
            <p className="text-muted-foreground">
              {t(
                canStoreCrawlerAccess
                  ? "audit.results.shopify.expiredDescriptionWithForm"
                  : "audit.results.shopify.expiredDescriptionReadOnly",
                {
                  date: formatDate(expiredCredential.expiresAt),
                },
              )}
            </p>
          </>
        ) : (
          <>
            <AlertTitle>{t("audit.results.shopify.limitedTitle")}</AlertTitle>
            {setupHint}
            <p className="text-muted-foreground">
              {t(
                canStoreCrawlerAccess
                  ? "audit.results.shopify.limitedDescriptionWithForm"
                  : "audit.results.shopify.limitedDescriptionReadOnly",
              )}
            </p>
          </>
        )}

        {canStoreCrawlerAccess ? (
          <>
            <ol className="list-decimal space-y-1 pl-5 text-muted-foreground">
              <li>{t("audit.results.shopify.step1")}</li>
              <li>
                <RichText
                  id="audit.results.shopify.step2"
                  values={{ host }}
                  components={{
                    host: (children) => (
                      <span className="font-mono">{children}</span>
                    ),
                  }}
                />
              </li>
              <li>{t("audit.results.shopify.step3")}</li>
            </ol>

            {/* Keyed by host: the report stays mounted when the audit changes. */}
            <CrawlerAccessForm
              key={host}
              projectId={projectId}
              initialHost={host}
              lockHost
            />
          </>
        ) : null}

        <div className="flex flex-wrap items-center gap-4">
          {rerunButton}
          <a
            className="text-primary underline underline-offset-3"
            href={SHOPIFY_CRAWLER_ACCESS_DOC_URL}
            target="_blank"
            rel="noreferrer"
          >
            {t("audit.results.shopify.guideLink")}
          </a>
        </div>
      </div>
    </Alert>
  );
}
