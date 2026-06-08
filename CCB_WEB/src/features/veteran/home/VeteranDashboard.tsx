import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Link2,
  MapPin,
  User as UserIcon,
  Users,
} from "lucide-react";
import { DonutChart } from "@/features/admin/dashboard/components/DonutChart";
import { VerticalBarChart } from "@/features/admin/dashboard/components/VerticalBarChart";
import { VeteranEventCalendar } from "@/features/veteran/home/VeteranEventCalendar";
import type { VeteranDashboardData } from "@/features/veteran/home/useVeteranDashboardData";
import {
  buildConnectionStatusChart,
  buildConnectionTypeChart,
  buildRegistrationStatusChart,
  countPendingIncoming,
  getRecentConnections,
  getUpcomingEvents,
} from "@/features/veteran/home/veteranDashboard.utils";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { CardEmptyState, CardListScroll } from "@/shared/ui";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type VeteranDashboardProps = {
  data: VeteranDashboardData;
};

function formatCount(value: number) {
  return new Intl.NumberFormat().format(value);
}

type StatCardProps = {
  label: string;
  value: number;
  icon: ReactNode;
  hint?: string;
};

function StatCard({ label, value, icon, hint }: StatCardProps) {
  return (
    <Card className="veteran-dashboard__stat">
      <CardContent className="flex items-start gap-3 p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold tabular-nums">{formatCount(value)}</p>
          {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
      </CardContent>
    </Card>
  );
}

export function VeteranDashboard({ data }: VeteranDashboardProps) {
  const { t, locale } = useI18n();
  const { veteran, account, serviceHistory, participation, connections } = data;

  const avatarSrc =
    resolveMediaUrl(veteran.avatarUrl) ?? resolveMediaUrl(account.avatarUrl);

  const connectionStatusChart = useMemo(
    () =>
      buildConnectionStatusChart(connections, (status) => {
        const key = `connections.status.${status}`;
        const label = t(key);
        return label === key ? status : label;
      }),
    [connections, t]
  );

  const registrationStatusChart = useMemo(
    () =>
      buildRegistrationStatusChart(participation, (status) => {
        const key = `event_registrations.status.${status}`;
        const label = t(key);
        return label === key ? status : label;
      }),
    [participation, t]
  );

  const connectionTypeChart = useMemo(
    () =>
      buildConnectionTypeChart(connections, (type) => {
        const key = `connections.type.${type}`;
        const label = t(key);
        return label === key ? type : label;
      }),
    [connections, t]
  );

  const pendingIncoming = countPendingIncoming(connections, veteran.id);
  const acceptedCount = connections.filter((row) => row.status === "accepted").length;
  const activeRegistrations = participation.filter((row) => row.status !== "cancelled").length;
  const recentConnections = getRecentConnections(connections);
  const upcomingEvents = getUpcomingEvents(participation);

  const veteranStatusLabel = (() => {
    const key = `veterans.status.${veteran.status}`;
    const label = t(key);
    return label === key ? veteran.status : label;
  })();

  const registrationStatusLabel = (status: string) => {
    const key = `event_registrations.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const connectionStatusLabel = (status: string) => {
    const key = `connections.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const connectionTypeLabel = (type: string) => {
    const key = `connections.type.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  return (
    <div className="veteran-dashboard mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-brand-brown">{t("veteran_home.title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("veteran_home.description")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t("veteran_home.stats.connections")}
          value={connections.length}
          icon={<Link2 className="size-5" />}
        />
        <StatCard
          label={t("veteran_home.stats.accepted")}
          value={acceptedCount}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label={t("veteran_home.stats.pending")}
          value={pendingIncoming}
          icon={<Users className="size-5" />}
          hint={t("veteran_home.stats.pending_hint")}
        />
        <StatCard
          label={t("veteran_home.stats.events")}
          value={activeRegistrations}
          icon={<CalendarDays className="size-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0">
            <div>
              <CardTitle className="text-base">{t("veteran_home.profile_card.title")}</CardTitle>
              <CardDescription>{t("veteran_home.profile_card.description")}</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link to="/profile">{t("veteran_home.edit_profile")}</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted">
                {avatarSrc ? (
                  <img
                    src={avatarSrc}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : (
                  <UserIcon className="size-8 text-muted-foreground" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-lg font-semibold text-brand-brown">{veteran.fullName}</p>
                <p className="text-sm text-muted-foreground">{account.email}</p>
                <Badge variant="outline" className="mt-2">
                  {veteranStatusLabel}
                </Badge>
              </div>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">{t("public.veterans.hometown")}</dt>
                <dd className="font-medium">{veteran.hometown ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">{t("public.veterans.years")}</dt>
                <dd className="font-medium">
                  {veteran.birthYear ?? "—"}
                  {veteran.deathYear != null && veteran.deathYear > 0
                    ? ` — ${veteran.deathYear}`
                    : ""}
                </dd>
              </div>
            </dl>

            {veteran.achievements ? (
              <div>
                <p className="text-sm text-muted-foreground">
                  {t("public.veterans.achievements")}
                </p>
                <CardListScroll maxHeightClass="max-h-36" className="mt-1">
                  <p className="whitespace-pre-wrap text-sm">{veteran.achievements}</p>
                </CardListScroll>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="shrink-0">
            <CardTitle className="text-base">{t("public.veterans.service_history")}</CardTitle>
            <CardDescription>{t("veteran_home.service_history_desc")}</CardDescription>
          </CardHeader>
          <CardContent className="min-h-0">
            {serviceHistory.length === 0 ? (
              <CardEmptyState bordered={false} minHeightClass="min-h-28">
                {t("veteran_home.service_history_empty")}
              </CardEmptyState>
            ) : (
              <CardListScroll>
                <ul className="space-y-3">
                {serviceHistory.map((row) => (
                  <li key={row.id} className="rounded-md border p-3">
                    <p className="font-medium">
                      {row.unitName ?? t("public.veterans.unknown_unit")}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {row.startYear}
                      {row.endYear ? ` — ${row.endYear}` : ""}
                      {row.regionName ? ` · ${row.regionName}` : ""}
                      {row.periodName ? ` · ${row.periodName}` : ""}
                    </p>
                    {row.roleTitle ? (
                      <p className="mt-1 text-sm text-muted-foreground">{row.roleTitle}</p>
                    ) : null}
                  </li>
                ))}
                </ul>
              </CardListScroll>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <DonutChart
          title={t("veteran_home.charts.connections")}
          description={t("veteran_home.charts.connections_desc")}
          data={connectionStatusChart}
          formatValue={formatCount}
          centerLabel={t("veteran_home.charts.total")}
        />
        <DonutChart
          title={t("veteran_home.charts.registrations")}
          description={t("veteran_home.charts.registrations_desc")}
          data={registrationStatusChart}
          formatValue={formatCount}
          centerLabel={t("veteran_home.charts.total")}
        />
        <VerticalBarChart
          title={t("veteran_home.charts.connection_types")}
          description={t("veteran_home.charts.connection_types_desc")}
          data={connectionTypeChart}
          formatValue={formatCount}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="flex flex-col">
          <CardHeader className="flex shrink-0 flex-row items-start justify-between gap-2 space-y-0">
            <div>
              <CardTitle className="text-base">{t("veteran_home.connections_recent")}</CardTitle>
              <CardDescription>{t("veteran_home.connections_recent_desc")}</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/veteran/connections">{t("veteran_home.view_all_connections")}</Link>
            </Button>
          </CardHeader>
          <CardContent className="min-h-0">
            {recentConnections.length === 0 ? (
              <CardEmptyState bordered={false} minHeightClass="min-h-28">
                {t("user_connections.empty")}
              </CardEmptyState>
            ) : (
              <CardListScroll>
                <ul className="space-y-3">
                {recentConnections.map((row) => {
                  const isIncoming = row.veteranId2 === veteran.id;
                  const otherName = isIncoming ? row.veteran1Name : row.veteran2Name;
                  const otherAvatarUrl = isIncoming
                    ? row.veteran1AvatarUrl
                    : row.veteran2AvatarUrl;
                  return (
                    <li
                      key={row.id}
                      className="flex items-start gap-3 rounded-md border p-3"
                    >
                      <VeteranAvatar
                        fullName={otherName}
                        avatarUrl={otherAvatarUrl}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-brand-brown">{otherName}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {connectionTypeLabel(row.connectionType)}
                          {" · "}
                          {formatLocaleDateTime(row.createdAt, locale)}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {isIncoming
                            ? t("user_connections.direction.incoming")
                            : t("user_connections.direction.outgoing")}
                        </p>
                        <Badge variant="outline" className="mt-2">
                          {connectionStatusLabel(row.status)}
                        </Badge>
                      </div>
                    </li>
                  );
                })}
                </ul>
              </CardListScroll>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="flex shrink-0 flex-row items-start justify-between gap-2 space-y-0">
            <div>
              <CardTitle className="text-base">{t("veteran_home.events_upcoming")}</CardTitle>
              <CardDescription>{t("veteran_home.events_upcoming_desc")}</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/veteran/registrations">{t("veteran_home.view_all_registrations")}</Link>
            </Button>
          </CardHeader>
          <CardContent className="min-h-0">
            {upcomingEvents.length === 0 ? (
              <CardEmptyState bordered={false} minHeightClass="min-h-28">
                {t("veteran_home.events_upcoming_empty")}
              </CardEmptyState>
            ) : (
              <CardListScroll>
                <ul className="space-y-3">
                {upcomingEvents.map((row) => (
                  <li key={row.id} className="rounded-md border p-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          to={`/events/${row.eventId}`}
                          className="font-medium text-brand-brown hover:underline"
                        >
                          {row.eventTitle}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                          <CalendarDays className="size-3.5 shrink-0" />
                          {formatLocaleDateTime(row.eventDate, locale)}
                        </p>
                        {row.location ? (
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3.5 shrink-0" />
                            {row.location}
                          </p>
                        ) : null}
                      </div>
                      <Badge variant="secondary">{registrationStatusLabel(row.status)}</Badge>
                    </div>
                  </li>
                ))}
                </ul>
              </CardListScroll>
            )}
          </CardContent>
        </Card>
      </div>

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-brand-brown">
              {t("veteran_home.calendar_section")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("veteran_home.calendar_section_desc")}</p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link to="/veteran/registrations">{t("veteran_home.view_all_registrations")}</Link>
          </Button>
        </div>
        <VeteranEventCalendar items={participation} embedded />
      </section>
    </div>
  );
}
