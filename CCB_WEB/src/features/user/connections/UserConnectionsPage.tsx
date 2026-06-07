import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ConnectionSuggestionsPanel } from "@/features/admin/connections/ConnectionSuggestionsPanel";
import {
  CONNECTION_STATUSES,
  type VeteranConnection,
} from "@/features/admin/connections/connection.types";
import {
  fetchVeteranConnections,
  updateConnectionStatus,
} from "@/features/admin/connections/connectionsService";
import { fetchMyVeteranProfile } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

export function UserConnectionsPage() {
  const { t, locale } = useI18n();
  const [profile, setProfile] = useState<Veteran | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [connections, setConnections] = useState<VeteranConnection[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [actingId, setActingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setProfileLoading(true);
    setProfileMissing(false);
    void fetchMyVeteranProfile()
      .then((v) => {
        if (!cancelled) setProfile(v);
      })
      .catch(() => {
        if (!cancelled) {
          setProfile(null);
          setProfileMissing(true);
        }
      })
      .finally(() => {
        if (!cancelled) setProfileLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadConnections = useCallback(async () => {
    if (!profile?.id) {
      setConnections([]);
      return;
    }
    setLoading(true);
    try {
      const list = await fetchVeteranConnections({
        veteranId: profile.id,
        status: statusFilter,
      });
      setConnections(list);
    } catch (e: unknown) {
      setConnections([]);
      appToast.error(formatApiError(e, t, "user_connections.load_failed"));
    } finally {
      setLoading(false);
    }
  }, [profile?.id, statusFilter, t]);

  useEffect(() => {
    void loadConnections();
  }, [loadConnections]);

  const sortedConnections = useMemo(
    () =>
      [...connections].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [connections]
  );

  const handleStatusUpdate = async (id: string, status: "accepted" | "rejected") => {
    setActingId(id);
    try {
      await updateConnectionStatus(id, status);
      appToast.success("connections.save_success");
      await loadConnections();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "connections.save_failed"));
    } finally {
      setActingId(null);
    }
  };

  if (profileLoading) {
    return <p className="text-sm text-muted-foreground">{t("common.loading")}</p>;
  }

  if (profileMissing || !profile) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-semibold text-brand-brown">
          {t("user_connections.title")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("user_connections.no_profile")}
        </p>
        <Link
          to="/profile"
          className="mt-4 inline-block text-sm font-medium text-brand-red hover:underline"
        >
          {t("user_connections.go_profile")}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-brand-brown">
          {t("user_connections.title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("user_connections.description")}
        </p>
      </div>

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
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : sortedConnections.length === 0 ? (
        <p className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
          {t("user_connections.empty")}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {sortedConnections.map((row) => {
            const isIncoming = row.veteranId2 === profile.id;
            const otherName = isIncoming ? row.veteran1Name : row.veteran2Name;
            const canRespond = isIncoming && row.status === "pending";

            return (
              <li
                key={row.id}
                className="rounded-lg border bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-brand-brown">{otherName}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t(`connections.type.${row.connectionType as "unit" | "region" | "period"}`) ||
                        row.connectionType}
                      {" · "}
                      {formatLocaleDateTime(row.createdAt, locale)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {isIncoming
                        ? t("user_connections.direction.incoming")
                        : t("user_connections.direction.outgoing")}
                    </p>
                  </div>
                  <Badge variant="outline">
                    {t(`connections.status.${row.status as "pending" | "accepted" | "rejected"}`) ||
                      row.status}
                  </Badge>
                </div>
                {canRespond ? (
                  <div className="mt-3 flex gap-2">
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
              </li>
            );
          })}
        </ul>
      )}

      <ConnectionSuggestionsPanel
        veteranId={profile.id}
        onConnectionCreated={() => void loadConnections()}
      />
    </div>
  );
}
