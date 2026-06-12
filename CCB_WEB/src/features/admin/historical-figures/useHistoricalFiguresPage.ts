import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { useHistoricalFiguresAllList } from "@/features/admin/historical-figures/useHistoricalFiguresAllList";
import { useHistoricalEventsPicker } from "@/features/admin/historical-events/useHistoricalEventsPicker";
import {
  createHistoricalFigure,
  deleteHistoricalFigure,
  updateHistoricalFigure,
} from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import {
  FIGURE_VETERAN_NONE,
  emptyFigureForm,
  figureFormToPayload,
  type FigureForm,
} from "@/features/admin/historical-figures/historicalFiguresPage.types";
import { buildHistoricalFiguresPageColumns } from "@/features/admin/historical-figures/historicalFiguresPageColumns";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { useI18n } from "@/i18n/I18nProvider";

export function useHistoricalFiguresPage() {
  const { t } = useI18n();
  const [searchParams] = useSearchParams();
  const [eventFilterId, setEventFilterId] = useState(
    () => searchParams.get("eventId") ?? ""
  );
  const { events } = useHistoricalEventsPicker(searchParams);
  const list = useHistoricalFiguresAllList(eventFilterId || undefined, true);
  const [veterans, setVeterans] = useState<Veteran[]>([]);

  useEffect(() => {
    let cancelled = false;
    const loadVeterans = async () => {
      try {
        const res = await fetchVeterans({ page: 1, pageSize: 100 });
        if (!cancelled) setVeterans(res.data);
      } catch {
        if (!cancelled) setVeterans([]);
      }
    };
    void loadVeterans();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<FigureForm, HistoricalFigure>({
    emptyForm: emptyFigureForm,
    validate: (form) => {
      const errs: Partial<Record<keyof FigureForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      return errs;
    },
    mapEntityToForm: (row) => ({
      name: row.name,
      biography: row.biography ?? "",
      roleInEvent: row.roleInEvent ?? "",
      veteranId: row.veteranId ?? FIGURE_VETERAN_NONE,
    }),
    onCreate: async (form) => {
      if (!eventFilterId) return;
      await createHistoricalFigure({
        historicalEventId: eventFilterId,
        ...figureFormToPayload(form),
      });
    },
    onUpdate: async (id, form) => {
      await updateHistoricalFigure(id, figureFormToPayload(form));
    },
    onDelete: async (id) => {
      await deleteHistoricalFigure(id);
    },
    toastKeys: {
      createSuccess: "historical_figures.create_success",
      saveSuccess: "historical_figures.save_success",
      deleteSuccess: "historical_figures.delete_success",
      createFailed: "historical_figures.create_failed",
      saveFailed: "historical_figures.save_failed",
      deleteFailed: "historical_figures.delete_failed",
    },
    refresh: list.refresh,
  });

  const showEventColumn = !eventFilterId;
  const columns = useMemo(
    () =>
      buildHistoricalFiguresPageColumns({
        t,
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        showEventColumn,
      }),
    [t, crud.openEdit, crud.setDeleteTarget, showEventColumn]
  );

  const openCreate = () => {
    if (!eventFilterId) return;
    crud.openCreate();
  };

  return {
    t,
    list,
    crud,
    veterans,
    events,
    eventFilterId,
    setEventFilterId,
    columns,
    showEventColumn,
    openCreate,
    canCreate: !!eventFilterId,
  };
}
