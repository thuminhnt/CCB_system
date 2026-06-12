import { Link } from "react-router-dom";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/ui/card";
import { CardEmptyState, CardListScroll } from "@/shared/ui";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import type { useVeteranDashboardViewModel } from "@/features/veteran/home/useVeteranDashboardViewModel";

type VeteranDashboardRecentConnectionsCardProps = Pick<
  ReturnType<typeof useVeteranDashboardViewModel>,
  | "t"
  | "locale"
  | "veteran"
  | "recentConnections"
  | "connectionTypeLabel"
  | "connectionStatusLabel"
>;

export function VeteranDashboardRecentConnectionsCard({
  t,
  locale,
  veteran,
  recentConnections,
  connectionTypeLabel,
  connectionStatusLabel,
}: VeteranDashboardRecentConnectionsCardProps) {
  return (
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
                const otherAvatarUrl = isIncoming ? row.veteran1AvatarUrl : row.veteran2AvatarUrl;
                return (
                  <li key={row.id} className="flex items-start gap-3 rounded-md border p-3">
                    <VeteranAvatar fullName={otherName} avatarUrl={otherAvatarUrl} size="sm" />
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
  );
}
