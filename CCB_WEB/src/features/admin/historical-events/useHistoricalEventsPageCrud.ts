import { useEffect, useState } from "react";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import {
  createHistoricalEvent,
  deleteHistoricalEvent,
  publishHistoricalEvent,
  updateHistoricalEvent,
  unpublishHistoricalEvent,
} from "@/features/admin/historical-events/historicalEventsService";
import {
  emptyHistoricalEventForm,
  NONE,
  toHistoricalEventPayload,
  type HistoricalEventForm,
} from "@/features/admin/historical-events/historicalEventsPage.constants";
import { validateHistoricalEventForm } from "@/features/admin/historical-events/historicalEventsPageValidation";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import type { Region } from "@/features/admin/regions/region.types";
import { fetchTags } from "@/features/admin/tags/tagsService";
import type { Tag } from "@/features/admin/tags/tag.types";
import { tagNamesToIds } from "@/features/admin/tags/tagUtils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export function useHistoricalEventsPageCrud(refresh: () => void | Promise<void>) {
  const { t } = useI18n();
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadOptions() {
      try {
        const [p, r, tagList] = await Promise.all([
          fetchHistoricalPeriods(),
          fetchRegions(),
          fetchTags(),
        ]);
        if (!cancelled) {
          setPeriods(p);
          setRegions(r);
          setTags(tagList);
        }
      } catch {
        if (!cancelled) {
          setPeriods([]);
          setRegions([]);
          setTags([]);
        }
      }
    }
    void loadOptions();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<HistoricalEventForm, HistoricalEvent>({
    emptyForm: emptyHistoricalEventForm,
    validate: (form) => validateHistoricalEventForm(form, t),
    mapEntityToForm: (row) => ({
      title: row.title,
      overview: row.overview ?? "",
      historicalContext: row.historicalContext ?? "",
      keyDevelopments: row.keyDevelopments ?? "",
      imageUrl: row.imageUrl ?? "",
      yearStart: String(row.yearStart),
      yearEnd: row.yearEnd != null ? String(row.yearEnd) : "",
      periodId: row.periodId ?? NONE,
      regionId: row.regionId ?? NONE,
      tagIds: tagNamesToIds(row.tags, tags),
    }),
    onCreate: async (form) => {
      await createHistoricalEvent(toHistoricalEventPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateHistoricalEvent(id, toHistoricalEventPayload(form));
    },
    onDelete: async (id) => {
      await deleteHistoricalEvent(id);
    },
    toastKeys: {
      createSuccess: "historical_events.create_success",
      saveSuccess: "historical_events.save_success",
      deleteSuccess: "historical_events.delete_success",
      createFailed: "historical_events.create_failed",
      saveFailed: "historical_events.save_failed",
      deleteFailed: "historical_events.delete_failed",
    },
    refresh,
  });

  const handlePublish = async (row: HistoricalEvent) => {
    try {
      await publishHistoricalEvent(row.id);
      appToast.success(t("historical_events.publish_success"));
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "historical_events.publish_failed"));
    }
  };

  const handleUnpublish = async (row: HistoricalEvent) => {
    try {
      await unpublishHistoricalEvent(row.id);
      appToast.success(t("historical_events.unpublish_success"));
      await refresh();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "historical_events.unpublish_failed"));
    }
  };

  return { crud, periods, regions, tags, handlePublish, handleUnpublish };
}
