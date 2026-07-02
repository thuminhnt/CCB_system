import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Dt1DashboardStats, Dt2DashboardStats } from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";
import { Badge } from "@/ui/badge";

type DashboardActionBadgesProps = {
  dt1: Dt1DashboardStats | null;
  dt2: Dt2DashboardStats | null;
  pendingVerifications: number | null;
};

type ActionBadge = {
  key: string;
  label: string;
  count: number;
  href: string;
};

export function DashboardActionBadges({
  dt1,
  dt2,
  pendingVerifications,
}: DashboardActionBadgesProps) {
  const { t } = useI18n();

  const badges: ActionBadge[] = [];

  if (pendingVerifications != null && pendingVerifications > 0) {
    badges.push({
      key: "verifications",
      label: t("dashboard.actions.pending_verifications"),
      count: pendingVerifications,
      href: "/admin/veteran-verifications",
    });
  }

  if (dt1?.pendingConnections != null && dt1.pendingConnections > 0) {
    badges.push({
      key: "connections",
      label: t("dashboard.actions.pending_connections"),
      count: dt1.pendingConnections,
      href: "/admin/connections?status=pending",
    });
  }

  if (dt2?.draftHistoricalEvents != null && dt2.draftHistoricalEvents > 0) {
    badges.push({
      key: "draft-events",
      label: t("dashboard.actions.draft_events"),
      count: dt2.draftHistoricalEvents,
      href: "/admin/historical-events?status=draft",
    });
  }

  if (dt2?.draftArticles != null && dt2.draftArticles > 0) {
    badges.push({
      key: "draft-articles",
      label: t("dashboard.actions.draft_articles"),
      count: dt2.draftArticles,
      href: "/admin/articles?status=draft",
    });
  }

  if (dt1?.upcomingEvents != null && dt1.upcomingEvents > 0) {
    badges.push({
      key: "upcoming-events",
      label: t("dashboard.actions.upcoming_events"),
      count: dt1.upcomingEvents,
      href: "/admin/community-events?status=upcoming",
    });
  }

  if (badges.length === 0) return null;

  return (
    <section className="flex flex-col gap-3" aria-label={t("dashboard.actions.title")}>
      <h2 className="text-sm font-medium text-muted-foreground">
        {t("dashboard.actions.title")}
      </h2>
      <div className="flex flex-wrap gap-2">
        {badges.map((badge) => (
          <Link
            key={badge.key}
            to={badge.href}
            className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm transition-colors hover:bg-muted"
          >
            <Badge variant="secondary" className="tabular-nums">
              {badge.count}
            </Badge>
            <span>{badge.label}</span>
            <ArrowRight className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
          </Link>
        ))}
      </div>
    </section>
  );
}
