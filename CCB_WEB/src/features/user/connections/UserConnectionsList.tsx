import { Link } from "react-router-dom";
import { CONNECTION_STATUSES } from "@/features/admin/connections/connection.types";
import {
  userConnectionStatusLabel,
  userConnectionTypeLabel,
} from "@/features/user/connections/userConnectionsLabels";
import type { useUserConnectionsPage } from "@/features/user/connections/useUserConnectionsPage";
import { ContentLoadingState } from "@/shared/ui";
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
      <div className="uc-portal-toolbar" data-reveal>
        <span className="uc-portal-toolbar__label">{t("connections.filter_status")}</span>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px] border-[var(--uc-canvas-line)] bg-[var(--uc-canvas-paper)]">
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
        <ContentLoadingState variant="portal" data-reveal />
      ) : sortedConnections.length === 0 ? (
        <div className="uc-portal-empty" data-reveal>
          {t("user_connections.empty")}
        </div>
      ) : (
        <ul className="uc-portal-connections">
          {sortedConnections.map((row) => {
            const isIncoming = row.veteranId2 === profile.id;
            const otherId = isIncoming ? row.veteranId1 : row.veteranId2;
            const otherName = isIncoming ? row.veteran1Name : row.veteran2Name;
            const otherAvatarUrl = isIncoming ? row.veteran1AvatarUrl : row.veteran2AvatarUrl;
            const canRespond = isIncoming && row.status === "pending";
            const canCancel = !isIncoming && row.status === "pending";

            return (
              <li key={row.id} className="uc-portal-connection" data-reveal>
                <div className="flex items-start gap-3">
                  <VeteranAvatar fullName={otherName} avatarUrl={otherAvatarUrl} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link to={`/veterans/${otherId}`} className="uc-portal-connection__name">
                        {otherName}
                      </Link>
                      <Badge
                        variant="outline"
                        className="shrink-0 border-[var(--uc-canvas-line-gold)] bg-[color-mix(in_srgb,var(--story-gold)_18%,var(--uc-canvas-paper))] text-[var(--uc-canvas-ink)]"
                      >
                        {userConnectionStatusLabel(t, row.status)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--uc-canvas-ink-muted)]">
                      {userConnectionTypeLabel(t, row.connectionType)}
                      {" · "}
                      {formatLocaleDateTime(row.createdAt, locale)}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--uc-canvas-ink-muted)]">
                      {isIncoming
                        ? t("user_connections.direction.incoming")
                        : t("user_connections.direction.outgoing")}
                    </p>
                  </div>
                </div>
                {canRespond ? (
                  <div className="uc-portal-connection__actions flex flex-wrap gap-2">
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
                  <div className="uc-portal-connection__actions">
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
