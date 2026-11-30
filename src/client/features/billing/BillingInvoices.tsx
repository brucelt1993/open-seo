import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import { Download, ReceiptText } from "lucide-react";
import { EmptyState } from "@/client/components/EmptyState";
import { QueryError } from "@/client/components/QueryState";
import { buttonVariants } from "@/client/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/client/components/ui/field";
import { Skeleton } from "@/client/components/ui/skeleton";
import { Switch } from "@/client/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { billingAccountQueryOptions } from "@/client/features/billing/billingAccountQuery";
import { useI18n, type TranslationKey } from "@/client/i18n";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import { queryClient } from "@/client/tanstack-db";
import {
  listBillingInvoices,
  setInvoiceEmails,
} from "@/serverFunctions/billing";

const DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  year: "numeric",
};

const INVOICE_STATUS_KEYS = {
  paid: "billing.invoices.status.paid",
  open: "billing.invoices.status.open",
  uncollectible: "billing.invoices.status.uncollectible",
  void: "billing.invoices.status.void",
  draft: "billing.invoices.status.draft",
} as const satisfies Record<string, TranslationKey>;

function isInvoiceStatusKey(
  status: string,
): status is keyof typeof INVOICE_STATUS_KEYS {
  return Object.hasOwn(INVOICE_STATUS_KEYS, status);
}

const invoicesQueryOptions = queryOptions({
  queryKey: ["billing", "invoices"],
  queryFn: () => listBillingInvoices(),
});

/** Invoice emails and the newest invoices, the billing Invoices tab.
 *  Owner-only at the call site, as the server enforces: invoices show the
 *  billing address. */
export function BillingInvoices({
  invoiceEmailsEnabled,
}: {
  invoiceEmailsEnabled: boolean;
}) {
  return (
    <div className="space-y-4">
      <InvoiceEmailsToggle invoiceEmailsEnabled={invoiceEmailsEnabled} />
      <InvoiceTable />
    </div>
  );
}

function InvoiceEmailsToggle({
  invoiceEmailsEnabled,
}: {
  invoiceEmailsEnabled: boolean;
}) {
  const { t } = useI18n();
  const mutation = useMutation({
    mutationFn: (enabled: boolean) => setInvoiceEmails({ data: { enabled } }),
    // The error shows inline under the switch.
    meta: { errorToast: false },
    onSuccess: (_, enabled) => {
      queryClient.setQueryData(billingAccountQueryOptions().queryKey, (prev) =>
        prev ? { ...prev, invoiceEmailsEnabled: enabled } : prev,
      );
    },
  });

  const checked = mutation.isPending
    ? mutation.variables
    : invoiceEmailsEnabled;

  return (
    <Field>
      <div className="flex items-center gap-2">
        <Switch
          id="billing-invoice-emails"
          checked={checked}
          disabled={mutation.isPending}
          onCheckedChange={(enabled) => mutation.mutate(enabled)}
        />
        <FieldLabel htmlFor="billing-invoice-emails">
          {t("billing.invoices.emailReceiptsLabel")}
        </FieldLabel>
      </div>
      <FieldDescription>
        {t("billing.invoices.emailReceiptsDescription")}
      </FieldDescription>
      {mutation.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {getStandardErrorMessage(
            mutation.error,
            t("billing.invoices.saveSettingError"),
          )}
        </p>
      ) : null}
    </Field>
  );
}

function InvoiceTable() {
  const { t, formatDate, formatNumber } = useI18n();
  const invoicesQuery = useQuery(invoicesQueryOptions);

  if (invoicesQuery.isPending) {
    return (
      <div aria-busy className="space-y-2">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-8 w-full" />
      </div>
    );
  }

  if (invoicesQuery.isError) {
    return (
      <QueryError
        error={invoicesQuery.error}
        fallback={t("billing.invoices.loadError")}
        onRetry={() => void invoicesQuery.refetch()}
        isRetrying={invoicesQuery.isFetching}
      />
    );
  }

  const { invoices, hasMore } = invoicesQuery.data;

  if (invoices.length === 0) {
    return (
      <EmptyState
        variant="plain"
        icon={ReceiptText}
        title={t("billing.invoices.emptyTitle")}
        description={t("billing.invoices.emptyDescription")}
      />
    );
  }

  return (
    <div className="space-y-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("billing.invoices.columns.invoice")}</TableHead>
            <TableHead>{t("billing.invoices.columns.date")}</TableHead>
            <TableHead>{t("billing.invoices.columns.period")}</TableHead>
            <TableHead>{t("billing.invoices.columns.amount")}</TableHead>
            <TableHead>{t("billing.invoices.columns.status")}</TableHead>
            <TableHead>
              <span className="sr-only">
                {t("billing.invoices.columns.download")}
              </span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {invoices.map((invoice) => {
            const normalizedStatus = invoice.status.toLowerCase();
            const statusKey = isInvoiceStatusKey(normalizedStatus)
              ? INVOICE_STATUS_KEYS[normalizedStatus]
              : undefined;
            return (
              <TableRow key={invoice.id}>
                <TableCell className="font-medium">
                  {invoice.number ?? "—"}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {formatDate(invoice.createdAt, DATE_FORMAT)}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  {invoice.periodStart !== null && invoice.periodEnd !== null
                    ? `${formatDate(invoice.periodStart, DATE_FORMAT)} – ${formatDate(invoice.periodEnd, DATE_FORMAT)}`
                    : "—"}
                </TableCell>
                <TableCell className="tabular-nums">
                  {formatNumber(invoice.total, {
                    style: "currency",
                    currency: invoice.currency.toUpperCase(),
                  })}
                </TableCell>
                <TableCell className={statusKey ? undefined : "capitalize"}>
                  {statusKey ? t(statusKey) : invoice.status}
                </TableCell>
                <TableCell className="text-right">
                  {invoice.pdfUrl ? (
                    <a
                      href={invoice.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                      aria-label={t("billing.invoices.downloadAriaLabel", {
                        invoice:
                          invoice.number ??
                          t("billing.invoices.invoiceFallback"),
                      })}
                    >
                      <Download />
                      {t("billing.invoices.pdfButton")}
                    </a>
                  ) : null}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {hasMore ? (
        <p className="text-xs text-muted-foreground">
          {t("billing.invoices.hasMore")}
        </p>
      ) : null}
    </div>
  );
}
