import { CONNECTION_STATUSES } from "@/features/admin/connections/connection.types";
import {
  userConnectionStatusLabel,
  userConnectionTypeLabel,
} from "@/features/user/connections/userConnectionsLabels";
import type { useUserConnectionsPage } from "@/features/user/connections/useUserConnectionsPage";
import { CardEmptyState } from "@/shared/ui";
import { VeteranAvatar } from "@/shared/veteran/VeteranAvatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

type UserConnectionsListProps = Pick<
  ReturnType<typeof useUserConnectionsPage>,
  | "t"
  | "locale"
  | "profile"
  | "loading"
  | "statusFilter"
  | "setStatusFilter"
  | "sortedConnections"
  | "actingId"
  | "handleStatusUpdate"
  | "handleCancelRequest"
>;

export function UserConnectionsList({
  t,
  locale,
  profile,
  loading,
  statusFilter,
  setStatusFilter,
  sortedConnections,
  actingId,
  handleStatusUpdate,
  handleCancelRequest,
}: UserConnectionsListProps) {
  if (!profile) return null;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="text-sm font-medium text-brand-brown">
          {t("connections.filter_status")}
        </label>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("common.all")}</SelectItem>
            {CONNECTION_STATUSES.map((status) => (
              <SelectItem key={status} value={status}>
                {t(`connections.status.${status}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <CardEmptyState bordered={false} minHeightClass="min-h-32">
          {t("common.loading")}
        </CardEmptyState>
      ) : sortedConnections.length === 0 ? (
        <CardEmptyState>{t("user_connections.empty")}</CardEmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {sortedConnections.map((row) => {
            const isIncoming = row.veteranId2 === profile.id;
            const otherName = isIncoming ? row.veteran1Name : row.veteran2Name;
            const otherAvatarUrl = isIncoming ? row.veteran1AvatarUrl : row.veteran2AvatarUrl;
            const canRespond = isIncoming && row.status === "pending";
            const canCancel = !isIncoming && row.status === "pending";

            return (
              <li
                key={row.id}
                className="flex h-full flex-col rounded-lg border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <VeteranAvatar fullName={otherName} avatarUrl={otherAvatarUrl} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="font-medium text-brand-brown">{otherName}</p>
                      <Badge variant="outline" className="shrink-0">
                        {userConnectionStatusLabel(t, row.status)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {userConnectionTypeLabel(t, row.connectionType)}
                      {" · "}
                      {formatLocaleDateTime(row.createdAt, locale)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {isIncoming
                        ? t("user_connections.direction.incoming")
                        : t("user_connections.direction.outgoing")}
                    </p>
                  </div>
                </div>
                {canRespond ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={actingId === row.id}
                      onClick={() => void handleStatusUpdate(row.id, "accepted")}
                    >
                      {t("connections.actions.accept")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actingId === row.id}
                      onClick={() => void handleStatusUpdate(row.id, "rejected")}
                    >
                      {t("connections.actions.reject")}
                    </Button>
                  </div>
                ) : null}
                {canCancel ? (
                  <div className="mt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={actingId === row.id}
                      onClick={() => void handleCancelRequest(row.id)}
                    >
                      {t("user_connections.cancel_request")}
                    </Button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
