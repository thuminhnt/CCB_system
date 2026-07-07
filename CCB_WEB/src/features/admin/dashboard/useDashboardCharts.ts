import { useMemo } from "react";
import type { ChartItem } from "@/features/admin/dashboard/components/chart.types";
import type { Dt1DashboardStats, Dt2DashboardStats } from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";

export function useDashboardCharts(
  dt1: Dt1DashboardStats | null,
  dt2: Dt2DashboardStats | null
) {
  const { t, locale } = useI18n();

  const formatNumber = useMemo(() => {
    const numberFormat = new Intl.NumberFormat(locale === "en" ? "en-US" : "vi-VN");
    return (value: number) => numberFormat.format(value);
  }, [locale]);

  const unknownVeterans = dt1
    ? Math.max(0, dt1.totalVeterans - dt1.activeVeterans - dt1.deceasedVeterans)
    : null;

  const confirmedConnections = dt1
    ? Math.max(0, dt1.totalConnections - dt1.pendingConnections)
    : null;

  const veteranDonut: ChartItem[] = [
    {
      label: t("dashboard.labels.active"),
      value: dt1?.activeVeterans ?? null,
      colorClass: "chart-red",
      href: "/admin/users?role=veteran",
    },
    {
      label: t("dashboard.labels.deceased"),
      value: dt1?.deceasedVeterans ?? null,
      colorClass: "chart-maroon",
      href: "/admin/users?role=veteran",
    },
    {
      label: t("dashboard.labels.unknown"),
      value: unknownVeterans,
      colorClass: "chart-bronze",
      href: "/admin/users?role=veteran",
    },
  ];

  const communityActivity: ChartItem[] = [
    {
      label: t("dashboard.labels.events"),
      value: dt1?.totalEvents ?? null,
      colorClass: "chart-red",
      href: "/admin/community-events",
    },
    {
      label: t("dashboard.labels.upcoming"),
      value: dt1?.upcomingEvents ?? null,
      colorClass: "chart-maroon",
      href: "/admin/community-events?status=upcoming",
    },
    {
      label: t("dashboard.labels.registrations"),
      value: dt1?.totalRegistrations ?? null,
      colorClass: "chart-gold",
      href: "/admin/event-registrations",
    },
    {
      label: t("dashboard.labels.connections"),
      value: dt1?.totalConnections ?? null,
      colorClass: "chart-bronze",
      href: "/admin/connections",
    },
  ];

  const connectionStack: ChartItem[] = [
    {
      label: t("dashboard.labels.confirmed"),
      value: confirmedConnections,
      colorClass: "chart-red",
      href: "/admin/connections?status=accepted",
    },
    {
      label: t("dashboard.labels.pending"),
      value: dt1?.pendingConnections ?? null,
      colorClass: "chart-gold",
      href: "/admin/connections?status=pending",
    },
  ];

  const infrastructure: ChartItem[] = [
    {
      label: t("dashboard.labels.units"),
      value: dt1?.totalMilitaryUnits ?? null,
      colorClass: "chart-red",
      href: "/admin/units",
    },
    {
      label: t("dashboard.labels.regions"),
      value: dt1?.totalRegions ?? null,
      colorClass: "chart-maroon",
      href: "/admin/regions",
    },
  ];

  const contentInventory: ChartItem[] = [
    {
      label: t("dashboard.labels.events"),
      value: dt2?.totalHistoricalEvents ?? null,
      colorClass: "chart-red",
      href: "/admin/historical-events",
    },
    {
      label: t("dashboard.labels.articles"),
      value: dt2?.totalArticles ?? null,
      colorClass: "chart-maroon",
      href: "/admin/articles",
    },
    {
      label: t("dashboard.labels.tags"),
      value: dt2?.totalTags ?? null,
      colorClass: "chart-gold",
      href: "/admin/tags",
    },
    {
      label: t("dashboard.labels.media"),
      value: dt2?.totalMediaFiles ?? null,
      colorClass: "chart-bronze",
      href: "/admin/media",
    },
    {
      label: t("dashboard.labels.figures"),
      value: dt2?.totalHistoricalFigures ?? null,
      colorClass: "chart-crimson",
      href: "/admin/historical-figures",
    },
  ];

  const publicationDonut: ChartItem[] = [
    {
      label: `${t("dashboard.labels.published")} (${t("dashboard.labels.events")})`,
      value: dt2?.publishedHistoricalEvents ?? null,
      colorClass: "chart-red",
      href: "/admin/historical-events?status=published",
    },
    {
      label: `${t("dashboard.labels.draft")} (${t("dashboard.labels.events")})`,
      value: dt2?.draftHistoricalEvents ?? null,
      colorClass: "chart-gold",
      href: "/admin/historical-events?status=draft",
    },
    {
      label: `${t("dashboard.labels.published")} (${t("dashboard.labels.articles")})`,
      value: dt2?.publishedArticles ?? null,
      colorClass: "chart-maroon",
      href: "/admin/articles?status=published",
    },
    {
      label: `${t("dashboard.labels.draft")} (${t("dashboard.labels.articles")})`,
      value: dt2?.draftArticles ?? null,
      colorClass: "chart-bronze",
      href: "/admin/articles?status=draft",
    },
  ];

  const contentViews: ChartItem[] = [
    {
      label: t("dashboard.stats.views_events"),
      value: dt2?.totalViewsHistoricalEvents ?? null,
      colorClass: "chart-red",
      href: "/admin/historical-events?status=published",
    },
    {
      label: t("dashboard.stats.views_articles"),
      value: dt2?.totalViewsArticles ?? null,
      colorClass: "chart-maroon",
      href: "/admin/articles?status=published",
    },
  ];

  return {
    formatNumber,
    veteranDonut,
    totalVeterans: dt1?.totalVeterans ?? null,
    communityActivity,
    connectionStack,
    infrastructure,
    contentInventory,
    publicationDonut,
    contentViews,
  };
}
