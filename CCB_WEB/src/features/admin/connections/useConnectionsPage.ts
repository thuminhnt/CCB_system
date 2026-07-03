import { useCallback, useEffect, useMemo, useState } from "react";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { useListStatusFromUrl } from "@/features/admin/_shared/crud/useListStatusFromUrl";
import { buildConnectionsPageColumns } from "@/features/admin/connections/connectionsPageColumns";
import { useConnectionsList } from "@/features/admin/connections/useConnectionsList";
import {
  CONNECTION_STATUSES,
  type VeteranConnection,
} from "@/features/admin/connections/connection.types";
import { connectionStatusLabel, connectionTypeLabel } from "@/features/admin/connections/connectionsPageLabels";
import {
  emptyConnectionCreateForm,
  emptyConnectionStatusForm,
  type ConnectionCreateForm,
  type ConnectionStatusForm,
} from "@/features/admin/connections/connectionsPage.types";
import {
  createConnection,
  deleteConnection,
  updateConnectionStatus,
} from "@/features/admin/connections/connectionsService";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

export function useConnectionsPage() {
  const { t, locale } = useI18n();
  const list = useConnectionsList();
  useListStatusFromUrl(list, CONNECTION_STATUSES);
  const [veterans, setVeterans] = useState<Veteran[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadVeterans() {
      try {
        const res = await fetchVeterans({ page: 1, pageSize: 200 });
        if (!cancelled) setVeterans(res.data);
      } catch {
        if (!cancelled) setVeterans([]);
      }
    }
    void loadVeterans();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<ConnectionStatusForm, VeteranConnection>({
    emptyForm: emptyConnectionStatusForm,
    validate: () => ({}),
    mapEntityToForm: (row) => ({
      status: row.status,
      veteran1Name: row.veteran1Name,
      veteran2Name: row.veteran2Name,
      connectionType: row.connectionType,
    }),
    onUpdate: async (id, form) => {
      await updateConnectionStatus(id, form.status);
    },
    onDelete: async (id) => {
      await deleteConnection(id);
    },
    toastKeys: {
      createSuccess: "connections.save_success",
      saveSuccess: "connections.save_success",
      deleteSuccess: "connections.delete_success",
      createFailed: "connections.save_failed",
      saveFailed: "connections.save_failed",
      deleteFailed: "connections.delete_failed",
    },
    refresh: list.refresh,
  });

  const createCrud = useAdminCrudForm<ConnectionCreateForm, VeteranConnection>({
    emptyForm: emptyConnectionCreateForm,
    validate: (form) => {
      const errs: Partial<Record<keyof ConnectionCreateForm, string>> = {};
      if (!form.veteranId1) errs.veteranId1 = t("validation.required");
      if (!form.veteranId2) errs.veteranId2 = t("validation.required");
      if (form.veteranId1 && form.veteranId2 && form.veteranId1 === form.veteranId2) {
        errs.veteranId2 = t("connections.create.same_veteran");
      }
      return errs;
    },
    mapEntityToForm: () => emptyConnectionCreateForm,
    onCreate: async (form) => {
      await createConnection({
        veteranId1: form.veteranId1,
        veteranId2: form.veteranId2,
        connectionType: form.connectionType,
      });
    },
    toastKeys: {
      createSuccess: "connections.create.success",
      saveSuccess: "connections.create.success",
      deleteSuccess: "connections.delete_success",
      createFailed: "connections.create.failed",
      saveFailed: "connections.create.failed",
      deleteFailed: "connections.delete_failed",
    },
    refresh: list.refresh,
  });

  const handleQuickStatus = useCallback(
    async (row: VeteranConnection, status: string) => {
      try {
        await updateConnectionStatus(row.id, status);
        appToast.success(t("connections.save_success"));
        await list.refresh();
      } catch (err: unknown) {
        appToast.error(formatApiError(err, t, "connections.save_failed"));
      }
    },
    [list.refresh, t]
  );

  const formatDate = useCallback(
    (iso: string) => formatLocaleDateTime(iso, locale),
    [locale]
  );

  const columns = useMemo(
    () =>
      buildConnectionsPageColumns({
        t,
        formatDate,
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        onQuickStatus: handleQuickStatus,
      }),
    [t, formatDate, crud.openEdit, crud.setDeleteTarget, handleQuickStatus]
  );

  const filterOptions = CONNECTION_STATUSES.map((s) => ({
    value: s,
    label: connectionStatusLabel(t, s),
  }));

  return {
    t,
    list,
    veterans,
    crud,
    createCrud,
    columns,
    filterOptions,
    connectionTypeLabel: (type: string) => connectionTypeLabel(t, type),
    connectionStatusLabel: (status: string) => connectionStatusLabel(t, status),
  };
}
