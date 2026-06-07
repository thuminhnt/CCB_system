import { DonutChart } from "@/features/admin/dashboard/components/DonutChart";
import { HorizontalBarChart } from "@/features/admin/dashboard/components/HorizontalBarChart";
import { VerticalBarChart } from "@/features/admin/dashboard/components/VerticalBarChart";
import { DashboardSectionHeader } from "@/features/admin/dashboard/DashboardSectionHeader";
import type { ChartItem } from "@/features/admin/dashboard/components/chart.types";
import { useI18n } from "@/i18n/I18nProvider";

type DashboardDt2SectionProps = {
  formatNumber: (value: number) => string;
  contentInventory: ChartItem[];
  publicationDonut: ChartItem[];
  contentViews: ChartItem[];
  totalContentItems: number | null;
};

export function DashboardDt2Section({
  formatNumber,
  contentInventory,
  publicationDonut,
  contentViews,
  totalContentItems,
}: DashboardDt2SectionProps) {
  const { t } = useI18n();

  return (
    <section className="flex flex-col gap-4">
      <DashboardSectionHeader
        title={t("dashboard.section_dt2")}
        description={t("dashboard.section_dt2_desc")}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <DonutChart
          title={t("dashboard.charts.publication_mix")}
          description={t("dashboard.charts.publication_mix_desc")}
          data={publicationDonut}
          formatValue={formatNumber}
          centerLabel={t("dashboard.charts.center_total")}
          centerValue={totalContentItems}
        />
        <VerticalBarChart
          title={t("dashboard.charts.content_totals")}
          description={t("dashboard.charts.content_totals_desc")}
          data={contentInventory}
          formatValue={formatNumber}
        />
        <HorizontalBarChart
          title={t("dashboard.charts.content_views")}
          description={t("dashboard.charts.content_views_desc")}
          data={contentViews}
          formatValue={formatNumber}
        />
      </div>
    </section>
  );
}
