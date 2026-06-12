import { useCallback, useEffect, useState } from "react";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import { fetchMilitaryUnits } from "@/features/admin/units/militaryUnitsService";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import {
  createServiceHistory,
  deleteServiceHistory,
  fetchServiceHistoryByVeteran,
  updateServiceHistory,
} from "@/features/admin/veterans/serviceHistoryService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";
import type { Region } from "@/features/admin/regions/region.types";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";
import {
  emptyHistoryForm,
  SERVICE_HISTORY_NONE,
  type HistoryFieldErrors,
  type HistoryForm,
} from "@/features/admin/veterans/serviceHistoryDialog.types";

type UseServiceHistoryDialogOptions = {
  open: boolean;
  veteranId: string | null;
};

export function useServiceHistoryDialog({ open, veteranId }: UseServiceHistoryDialogOptions) {
  const { t } = useI18n();
  const [items, setItems] = useState<ServiceHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [units, setUnits] = useState<MilitaryUnit[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<HistoryForm>(emptyHistoryForm);
  const [fieldErrors, setFieldErrors] = useState<HistoryFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceHistory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCatalog = useCallback(async () => {
    try {
      const [u, r, p] = await Promise.all([
        fetchMilitaryUnits(),
        fetchRegions(),
        fetchHistoricalPeriods(),
      ]);
      setUnits(u);
      setRegions(r);
      setPeriods(p);
    } catch {
      setUnits([]);
      setRegions([]);
      setPeriods([]);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    if (!veteranId) return;
    setLoading(true);
    try {
      const list = await fetchServiceHistoryByVeteran(veteranId);
      setItems(list);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "service_history.load_failed"));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [veteranId, t]);

  useEffect(() => {
    if (!open) return;
    void loadCatalog();
    void loadHistory();
  }, [open, loadCatalog, loadHistory]);

  const patchForm = (patch: Partial<HistoryForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) => patchFieldErrors(errs, patch));
  };

  const validate = (): HistoryFieldErrors => {
    const errs: HistoryFieldErrors = {};
    const start = Number(form.startYear);
    const end = form.endYear.trim() ? Number(form.endYear) : null;
    if (!form.startYear.trim() || Number.isNaN(start)) {
      errs.startYear = t("validation.year_invalid");
    }
    if (form.endYear.trim() && Number.isNaN(end)) {
      errs.endYear = t("validation.year_invalid");
    }
    if (
      !errs.startYear &&
      !errs.endYear &&
      end !== null &&
      !Number.isNaN(start) &&
      start > end
    ) {
      errs.endYear = t("validation.year_range");
    }
    return errs;
  };

  const toPayload = () => ({
    unitId: form.unitId === SERVICE_HISTORY_NONE ? null : form.unitId,
    regionId: form.regionId === SERVICE_HISTORY_NONE ? null : form.regionId,
    periodId: form.periodId === SERVICE_HISTORY_NONE ? null : form.periodId,
    startYear: Number(form.startYear),
    endYear: form.endYear.trim() ? Number(form.endYear) : null,
    roleTitle: form.roleTitle.trim() || null,
    note: form.note.trim() || null,
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyHistoryForm);
    setFieldErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: ServiceHistory) => {
    setEditingId(row.id);
    setForm({
      unitId: row.unitId ?? SERVICE_HISTORY_NONE,
      regionId: row.regionId ?? SERVICE_HISTORY_NONE,
      periodId: row.periodId ?? SERVICE_HISTORY_NONE,
      startYear: String(row.startYear),
      endYear: row.endYear != null ? String(row.endYear) : "",
      roleTitle: row.roleTitle ?? "",
      note: row.note ?? "",
    });
    setFieldErrors({});
    setFormOpen(true);
  };

  const submitForm = async () => {
    if (!veteranId) return;
    const clientErrors = validate();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      if (editingId) {
        await updateServiceHistory(editingId, toPayload());
        appToast.success("service_history.save_success");
      } else {
        await createServiceHistory({ veteranId, ...toPayload() });
        appToast.success("service_history.create_success");
      }
      setFormOpen(false);
      await loadHistory();
    } catch (e: unknown) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(
          _form ??
            formatApiError(
              e,
              t,
              editingId ? "service_history.save_failed" : "service_history.create_failed"
            )
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteServiceHistory(deleteTarget.id);
      setDeleteTarget(null);
      appToast.success("service_history.delete_success");
      await loadHistory();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "service_history.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  return {
    t,
    items,
    loading,
    units,
    regions,
    periods,
    formOpen,
    setFormOpen,
    editingId,
    form,
    patchForm,
    fieldErrors,
    submitting,
    deleteTarget,
    setDeleteTarget,
    deleting,
    openCreate,
    openEdit,
    submitForm,
    confirmDelete,
  };
}
