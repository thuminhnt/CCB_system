import {
  CalendarDays,
  FileText,
  ImageIcon,
  Link2,
  ScrollText,
  Users,
} from "lucide-react";
import { DashboardKpiCard } from "@/features/admin/dashboard/components/DashboardKpiCard";
import type { Dt1DashboardStats, Dt2DashboardStats } from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";

type DashboardKpiRowProps = {
  dt1: Dt1DashboardStats | null;
  dt2: Dt2DashboardStats | null;
  formatNumber: (value: number) => string;
};

export function DashboardKpiRow({ dt1, dt2, formatNumber }: DashboardKpiRowProps) {
  const { t } = useI18n();

  const items = [
    {
      key: "veterans",
      label: t("dashboard.stats.total_veterans"),
      value: dt1?.totalVeterans ?? null,
      icon: Users,
      href: "/admin/users?role=veteran",
    },
    {
      key: "connections",
      label: t("dashboard.stats.total_connections"),
      value: dt1?.totalConnections ?? null,
      icon: Link2,
      href: "/admin/connections",
    },
    {
      key: "events",
      label: t("dashboard.stats.total_events"),
      value: dt1?.totalEvents ?? null,
      icon: CalendarDays,
      href: "/admin/community-events",
    },
    {
      key: "historical-events",
      label: t("dashboard.stats.total_historical_events"),
      value: dt2?.totalHistoricalEvents ?? null,
      icon: ScrollText,
      href: "/admin/historical-events",
    },
    {
      key: "articles",
      label: t("dashboard.stats.total_articles"),
      value: dt2?.totalArticles ?? null,
      icon: FileText,
      href: "/admin/articles",
    },
    {
      key: "media",
      label: t("dashboard.stats.total_media"),
      value: dt2?.totalMediaFiles ?? null,
      icon: ImageIcon,
      href: "/admin/media",
    },
  ] as const;

  return (
    <section
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6"
      aria-label={t("dashboard.kpi.title")}
    >
      {items.map((item) => (
        <DashboardKpiCard
          key={item.key}
          label={item.label}
          value={item.value}
          formatValue={formatNumber}
          icon={item.icon}
          href={item.href}
        />
      ))}
    </section>
  );
}
