import { useCallback, useEffect, useState } from "react";
import { PlusIcon } from "lucide-react";
import {
  CreateEditDialog,
  DeleteConfirmDialog,
  FormField,
} from "@/features/admin/_shared/crud";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/ui/table";
import { Textarea } from "@/ui/textarea";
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

const NONE = "__none__";

type HistoryForm = {
  unitId: string;
  regionId: string;
  periodId: string;
  startYear: string;
  endYear: string;
  roleTitle: string;
  note: string;
};

type FieldErrors = Partial<Record<keyof HistoryForm, string>>;

const emptyForm: HistoryForm = {
  unitId: NONE,
  regionId: NONE,
  periodId: NONE,
  startYear: "",
  endYear: "",
  roleTitle: "",
  note: "",
};

type ServiceHistoryDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  veteranId: string | null;
  veteranName: string;
};

export function ServiceHistoryDialog({
  open,
  onOpenChange,
  veteranId,
  veteranName,
}: ServiceHistoryDialogProps) {
  const { t } = useI18n();
  const [items, setItems] = useState<ServiceHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [units, setUnits] = useState<MilitaryUnit[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<HistoryForm>(emptyForm);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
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

  const validate = (): FieldErrors => {
    const errs: FieldErrors = {};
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
    unitId: form.unitId === NONE ? null : form.unitId,
    regionId: form.regionId === NONE ? null : form.regionId,
    periodId: form.periodId === NONE ? null : form.periodId,
    startYear: Number(form.startYear),
    endYear: form.endYear.trim() ? Number(form.endYear) : null,
    roleTitle: form.roleTitle.trim() || null,
    note: form.note.trim() || null,
  });

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFieldErrors({});
    setFormOpen(true);
  };

  const openEdit = (row: ServiceHistory) => {
    setEditingId(row.id);
    setForm({
      unitId: row.unitId ?? NONE,
      regionId: row.regionId ?? NONE,
      periodId: row.periodId ?? NONE,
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
              editingId
                ? "service_history.save_failed"
                : "service_history.create_failed"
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

  const yearRange = (row: ServiceHistory) =>
    row.endYear != null ? `${row.startYear} – ${row.endYear}` : String(row.startYear);

  const selectField = (
    id: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    options: { id: string; name: string }[],
    error?: string
  ) => (
    <FormField label={label} htmlFor={id} error={error}>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id={id} aria-invalid={!!error}>
          <SelectValue placeholder={t("service_history.fields.none")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>{t("service_history.fields.none")}</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormField>
  );

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[90vh] flex-col gap-0 overflow-hidden sm:max-w-3xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle>{t("service_history.dialog_title")}</DialogTitle>
            <DialogDescription>
              {t("service_history.dialog_description", { name: veteranName })}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 overflow-y-auto py-4">
            <div className="flex justify-end">
              <Button type="button" size="sm" onClick={openCreate}>
                <PlusIcon data-icon="inline-start" />
                {t("service_history.add_button")}
              </Button>
            </div>

            {loading ? (
              <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("service_history.empty")}
              </p>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("service_history.fields.period")}</TableHead>
                      <TableHead>{t("service_history.fields.unit")}</TableHead>
                      <TableHead>{t("service_history.fields.region")}</TableHead>
                      <TableHead>{t("service_history.fields.years")}</TableHead>
                      <TableHead>{t("service_history.fields.role")}</TableHead>
                      <TableHead className="text-right">
                        {t("common.more_actions")}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell>{row.periodName ?? "—"}</TableCell>
                        <TableCell>{row.unitName ?? "—"}</TableCell>
                        <TableCell>{row.regionName ?? "—"}</TableCell>
                        <TableCell>{yearRange(row)}</TableCell>
                        <TableCell className="max-w-[120px] truncate">
                          {row.roleTitle ?? "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEdit(row)}
                            >
                              {t("common.edit")}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => setDeleteTarget(row)}
                            >
                              {t("common.delete")}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <CreateEditDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        mode={editingId ? "edit" : "create"}
        title={
          editingId
            ? t("service_history.edit_title")
            : t("service_history.create_title")
        }
        onSubmit={() => void submitForm()}
        isSubmitting={submitting}
      >
        {selectField(
          "sh-unit",
          t("service_history.fields.unit"),
          form.unitId,
          (unitId) => patchForm({ unitId }),
          units,
          fieldErrors.unitId
        )}
        {selectField(
          "sh-region",
          t("service_history.fields.region"),
          form.regionId,
          (regionId) => patchForm({ regionId }),
          regions,
          fieldErrors.regionId
        )}
        {selectField(
          "sh-period",
          t("service_history.fields.period"),
          form.periodId,
          (periodId) => patchForm({ periodId }),
          periods,
          fieldErrors.periodId
        )}
        <div className="grid grid-cols-2 gap-4">
          <FormField
            label={t("service_history.fields.start_year")}
            htmlFor="sh-start"
            error={fieldErrors.startYear}
          >
            <Input
              id="sh-start"
              type="number"
              aria-invalid={!!fieldErrors.startYear}
              value={form.startYear}
              onChange={(e) => patchForm({ startYear: e.target.value })}
            />
          </FormField>
          <FormField
            label={t("service_history.fields.end_year")}
            htmlFor="sh-end"
            error={fieldErrors.endYear}
          >
            <Input
              id="sh-end"
              type="number"
              aria-invalid={!!fieldErrors.endYear}
              value={form.endYear}
              onChange={(e) => patchForm({ endYear: e.target.value })}
            />
          </FormField>
        </div>
        <FormField label={t("service_history.fields.role")} htmlFor="sh-role">
          <Input
            id="sh-role"
            value={form.roleTitle}
            onChange={(e) => patchForm({ roleTitle: e.target.value })}
          />
        </FormField>
        <FormField label={t("service_history.fields.note")} htmlFor="sh-note">
          <Textarea
            id="sh-note"
            rows={2}
            value={form.note}
            onChange={(e) => patchForm({ note: e.target.value })}
          />
        </FormField>
      </CreateEditDialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        description={
          deleteTarget
            ? t("service_history.delete_description", {
                years: yearRange(deleteTarget),
              })
            : undefined
        }
        onConfirm={() => void confirmDelete()}
        isDeleting={deleting}
      />
    </>
  );
}
