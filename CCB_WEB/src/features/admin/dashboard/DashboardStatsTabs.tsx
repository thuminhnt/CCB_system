import { useState, type ReactNode } from "react";
import { DashboardSectionHeader } from "@/features/admin/dashboard/DashboardSectionHeader";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

type DashboardStatsTab = "dt1" | "dt2";

type DashboardStatsTabsProps = {
  dt1Content: ReactNode;
  dt2Content: ReactNode;
};

export function DashboardStatsTabs({ dt1Content, dt2Content }: DashboardStatsTabsProps) {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<DashboardStatsTab>("dt1");

  const tabs: { id: DashboardStatsTab; label: string; description: string }[] = [
    {
      id: "dt1",
      label: t("dashboard.section_dt1"),
      description: t("dashboard.section_dt1_desc"),
    },
    {
      id: "dt2",
      label: t("dashboard.section_dt2"),
      description: t("dashboard.section_dt2_desc"),
    },
  ];

  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <section className="flex flex-col gap-4">
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label={t("dashboard.tabs.label")}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-foreground hover:bg-muted"
              )}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <DashboardSectionHeader title={active.label} description={active.description} />

      <div role="tabpanel" className="flex flex-col gap-6">
        {activeTab === "dt1" ? dt1Content : dt2Content}
      </div>
    </section>
  );
}
