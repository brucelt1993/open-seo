import { useMemo } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { z } from "zod";
import { revalidateLogic } from "@tanstack/react-form";
import { useAppForm } from "@/client/components/form/useAppForm";
import { useAuditCapabilities } from "@/client/features/audit/shared";
import { RichText, useI18n } from "@/client/i18n";
import { isEveryAppClientAuthMode } from "@/lib/auth-mode";
import { saveCrawlerCredential } from "@/serverFunctions/crawlerAccess";
import {
  isCrawlerAccessExpired,
  parseSignatureExpiry,
} from "@/shared/crawler-access";

export const crawlerCredentialsQueryKey = ["crawler-credentials"];
export const saveCrawlerCredentialMutationKey = ["save-crawler-credential"];

/**
 * CRAWLER_ACCESS_SECRET is optional on Every App and on self-hosts, so the form
 * and the Shopify crawl warning say how to set it instead of failing on save.
 */
export function CrawlerAccessSetupHint() {
  useI18n();
  return (
    <RichText
      id={
        isEveryAppClientAuthMode()
          ? "integrations.crawlerAccess.setupHintEveryApp"
          : "integrations.crawlerAccess.setupHintSelfHost"
      }
      components={{
        code: (children) => <code>{children}</code>,
      }}
    />
  );
}

/** Whether to show the setup hint, once the server has said. */
export function useCrawlerAccessNeedsSetup(projectId: string) {
  return useAuditCapabilities(projectId).data?.canStoreCrawlerAccess === false;
}

type SignatureFormValues = {
  host: string;
  signatureInput: string;
  signature: string;
};

/**
 * The two values a merchant copies out of Shopify admin. `Signature-Agent` is
 * a constant we add ourselves, so it is not asked for here.
 */
export function CrawlerAccessForm({
  projectId,
  initialHost,
  lockHost = false,
  onSaved,
}: {
  /** The project (website) the signature is stored on. */
  projectId: string;
  initialHost: string;
  lockHost?: boolean;
  onSaved?: () => void;
}) {
  const { locale, t } = useI18n();
  const queryClient = useQueryClient();
  const signatureSchema = useMemo(
    () =>
      z.object({
        host: z
          .string()
          .trim()
          .min(1, t("integrations.crawlerAccess.validation.hostRequired")),
        signatureInput: z
          .string()
          .trim()
          .min(
            1,
            t("integrations.crawlerAccess.validation.signatureInputRequired"),
          )
          .refine(
            (value) => !isCrawlerAccessExpired(parseSignatureExpiry(value)),
            t("integrations.crawlerAccess.validation.expired"),
          ),
        signature: z
          .string()
          .trim()
          .min(1, t("integrations.crawlerAccess.validation.signatureRequired")),
      }),
    [t],
  );

  const saveMutation = useMutation({
    mutationKey: saveCrawlerCredentialMutationKey,
    mutationFn: (values: SignatureFormValues) =>
      saveCrawlerCredential({
        data: { projectId, ...values },
      }),
    onSuccess: async (result) => {
      if ("problem" in result) return;
      await queryClient.invalidateQueries({
        queryKey: crawlerCredentialsQueryKey,
      });
      toast.success(
        t("integrations.crawlerAccess.savedToast", {
          host: result.credential.host,
        }),
      );
      onSaved?.();
    },
  });

  const form = useAppForm({
    defaultValues: { host: initialHost, signatureInput: "", signature: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: signatureSchema },
    onSubmit: async ({ value, formApi }) => {
      const result = await saveMutation.mutateAsync(value);
      if ("problem" in result) {
        const { problem } = result;
        formApi.setErrorMap({
          onSubmit: {
            fields: {
              signatureInput:
                problem.reason === "wrong_domain"
                  ? t("integrations.crawlerAccess.errors.wrongDomain", {
                      signedHost: problem.signedHost,
                      host: problem.host,
                    })
                  : t("integrations.crawlerAccess.errors.rejected", {
                      host: problem.host,
                    }),
            },
          },
        });
        return;
      }
      formApi.reset({ ...value, signatureInput: "", signature: "" });
    },
  });

  if (useCrawlerAccessNeedsSetup(projectId)) {
    return (
      <p className="text-sm text-muted-foreground">
        {t("integrations.crawlerAccess.notConfigured")}
        {locale === "en" ? " " : null}
        <CrawlerAccessSetupHint />
      </p>
    );
  }

  return (
    <form.AppForm>
      <form.Form className="space-y-3">
        {!lockHost ? (
          <form.AppField name="host">
            {(field) => (
              <field.TextField
                label={t("integrations.crawlerAccess.fields.domain")}
                placeholder="store.example.com"
                className="font-mono"
                required
              />
            )}
          </form.AppField>
        ) : null}
        <form.AppField name="signatureInput">
          {(field) => (
            <field.TextField
              label="Signature-Input"
              type="password"
              autoComplete="off"
              data-ph-mask
              className="font-mono"
              placeholder="sig1=(...);expires=..."
              required
            />
          )}
        </form.AppField>
        <form.AppField name="signature">
          {(field) => (
            <field.TextField
              label="Signature"
              description={t(
                "integrations.crawlerAccess.fields.signatureDescription",
              )}
              type="password"
              autoComplete="off"
              data-ph-mask
              className="font-mono"
              placeholder="sig1=:...:"
              required
            />
          )}
        </form.AppField>
        <form.SubmitButton disabled={!projectId}>
          {t("integrations.crawlerAccess.saveButton")}
        </form.SubmitButton>
      </form.Form>
    </form.AppForm>
  );
}
