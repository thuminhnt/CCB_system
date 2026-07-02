import { useEffect, useState } from "react";
import { Check, Clock, UserPlus } from "lucide-react";
import {
  createConnection,
  fetchVeteranConnections,
  updateConnectionStatus,
} from "@/features/admin/connections/connectionsService";
import { CONNECTION_TYPES } from "@/features/admin/connections/connection.types";
import type { VeteranConnection } from "@/features/admin/connections/connection.types";
import { fetchMyVeteranProfile } from "@/features/admin/veterans/veteransService";
import { userConnectionTypeLabel } from "@/features/user/connections/userConnectionsLabels";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Spinner } from "@/ui/spinner";
import { hasRole } from "@/lib/authStorage";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";

type VeteranConnectButtonProps = {
  targetVeteranId: string;
  targetName: string;
  className?: string;
};

function findConnection(
  connections: VeteranConnection[],
  myId: string,
  targetId: string
): VeteranConnection | null {
  return (
    connections.find(
      (c) =>
        (c.veteranId1 === myId && c.veteranId2 === targetId) ||
        (c.veteranId1 === targetId && c.veteranId2 === myId)
    ) ?? null
  );
}

export function VeteranConnectButton({
  targetVeteranId,
  targetName,
  className,
}: VeteranConnectButtonProps) {
  const { t } = useI18n();
  const [myVeteranId, setMyVeteranId] = useState<string | null>(null);
  const [existing, setExisting] = useState<VeteranConnection | null>(null);
  const [ready, setReady] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [connectionType, setConnectionType] = useState<string>(
    CONNECTION_TYPES[0]
  );
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!hasRole("veteran")) {
      setReady(true);
      return;
    }
    let cancelled = false;
    async function load() {
      try {
        const me = await fetchMyVeteranProfile();
        if (cancelled) return;
        setMyVeteranId(me.id);
        if (me.id === targetVeteranId) {
          setReady(true);
          return;
        }
        const connections = await fetchVeteranConnections({ veteranId: me.id });
        if (cancelled) return;
        setExisting(findConnection(connections, me.id, targetVeteranId));
      } catch {
        /* not a linked veteran / no access — hide button */
      } finally {
        if (!cancelled) setReady(true);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [targetVeteranId]);

  if (!ready || !myVeteranId || myVeteranId === targetVeteranId) return null;

  const handleSubmit = async () => {
    if (!myVeteranId) return;
    setSubmitting(true);
    try {
      const created = await createConnection({
        veteranId1: myVeteranId,
        veteranId2: targetVeteranId,
        connectionType,
      });
      setExisting(created);
      setDialogOpen(false);
      appToast.success(t("public.veterans.connect.success"));
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "public.veterans.connect.failed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAccept = async () => {
    if (!existing) return;
    setSubmitting(true);
    try {
      const updated = await updateConnectionStatus(existing.id, "accepted");
      setExisting(updated);
      appToast.success(t("public.veterans.connect.accepted"));
    } catch (err: unknown) {
      appToast.error(
        formatApiError(err, t, "public.veterans.connect.accept_failed")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (existing?.status === "accepted") {
    return (
      <span className={`uc-veteran-connect uc-veteran-connect--done ${className ?? ""}`}>
        <Check className="size-4" strokeWidth={2} />
        {t("public.veterans.connect.connected")}
      </span>
    );
  }

  if (existing?.status === "pending") {
    const isIncoming = existing.veteranId2 === myVeteranId;
    if (isIncoming) {
      return (
        <Button
          type="button"
          size="sm"
          className={className}
          disabled={submitting}
          onClick={() => void handleAccept()}
        >
          {submitting ? (
            <Spinner data-icon="inline-start" />
          ) : (
            <Check data-icon="inline-start" className="size-4" />
          )}
          {t("public.veterans.connect.accept")}
        </Button>
      );
    }
    return (
      <span className={`uc-veteran-connect uc-veteran-connect--pending ${className ?? ""}`}>
        <Clock className="size-4" strokeWidth={2} />
        {t("public.veterans.connect.pending")}
      </span>
    );
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        className={className}
        onClick={() => setDialogOpen(true)}
      >
        <UserPlus data-icon="inline-start" className="size-4" />
        {t("public.veterans.connect.action")}
      </Button>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("public.veterans.connect.dialog_title")}</DialogTitle>
            <DialogDescription>
              {t("public.veterans.connect.dialog_desc", { name: targetName })}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">
              {t("public.veterans.connect.type_label")}
            </label>
            <Select value={connectionType} onValueChange={setConnectionType}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CONNECTION_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {userConnectionTypeLabel(t, type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              type="button"
              disabled={submitting}
              onClick={() => void handleSubmit()}
            >
              {submitting && <Spinner data-icon="inline-start" />}
              {t("public.veterans.connect.submit")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
