import { DataTableTabs } from "@/client/components/table/DataTableToolbar";
import { TableCard } from "@/client/components/ui/table";
import { TabsTrigger } from "@/client/components/ui/tabs";
import { BillingInvoices } from "@/client/features/billing/BillingInvoices";
import { BillingUsage } from "@/client/features/billing/BillingUsage";
import { useI18n, type TranslationKey } from "@/client/i18n";
import { BILLING_TABS, type BillingTab } from "@/shared/billing";

const TAB_LABEL_KEYS = {
  usage: "billing.tabs.usage",
  invoices: "billing.tabs.invoices",
} as const satisfies Record<BillingTab, TranslationKey>;

/**
 * Usage and, for owners, invoices in one card with a tab row. Members see
 * usage alone: invoices follow the billing permission.
 */
export function BillingTabs({
  tab,
  onTabChange,
  invoiceEmailsEnabled,
}: {
  tab: BillingTab;
  onTabChange: (tab: BillingTab) => void;
  /** Null hides the Invoices tab. */
  invoiceEmailsEnabled: boolean | null;
}) {
  const { t } = useI18n();
  const showInvoices = invoiceEmailsEnabled !== null && tab === "invoices";

  return (
    <TableCard>
      {invoiceEmailsEnabled !== null ? (
        <DataTableTabs
          value={tab}
          onValueChange={(value) => {
            const next = BILLING_TABS.find((item) => item.value === value);
            if (next) onTabChange(next.value);
          }}
        >
          {BILLING_TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {t(TAB_LABEL_KEYS[item.value])}
            </TabsTrigger>
          ))}
        </DataTableTabs>
      ) : null}
      <div className="p-4">
        {showInvoices ? (
          <BillingInvoices invoiceEmailsEnabled={invoiceEmailsEnabled} />
        ) : (
          <BillingUsage />
        )}
      </div>
    </TableCard>
  );
}
