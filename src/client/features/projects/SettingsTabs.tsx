import { NavTab, NavTabs } from "@/client/components/NavTabs";
import { useI18n } from "@/client/i18n";

const tabs = [
  {
    to: "/p/$projectId/settings" as const,
    labelKey: "projects.settings.generalTab" as const,
    exact: true,
  },
  {
    to: "/p/$projectId/settings/integrations" as const,
    labelKey: "projects.settings.integrationsTab" as const,
  },
];

export function SettingsTabs({ projectId }: { projectId: string }) {
  const { t } = useI18n();
  return (
    <NavTabs label={t("projects.settings.tabsAriaLabel")}>
      {tabs.map((tab) => (
        <NavTab
          key={tab.to}
          to={tab.to}
          params={{ projectId }}
          activeOptions={{ exact: tab.exact ?? false }}
        >
          {t(tab.labelKey)}
        </NavTab>
      ))}
    </NavTabs>
  );
}
