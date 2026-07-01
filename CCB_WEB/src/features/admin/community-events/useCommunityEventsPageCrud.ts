import { useEffect, useState } from "react";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import {
  createCommunityEvent,
  deleteCommunityEvent,
  updateCommunityEvent,
} from "@/features/admin/community-events/communityEventsService";
import {
  emptyCommunityEventForm,
  toCreateCommunityEventPayload,
  toUpdateCommunityEventPayload,
  type CommunityEventForm,
} from "@/features/admin/community-events/communityEventsPage.constants";
import { validateCommunityEventForm } from "@/features/admin/community-events/communityEventsPageValidation";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { useI18n } from "@/i18n/I18nProvider";
import { defaultFutureDatetimeLocal, toDatetimeLocalValue } from "@/lib/dateTimeForm";
import { NONE } from "@/features/admin/community-events/communityEventsPage.constants";

export function useCommunityEventsPageCrud(refresh: () => void | Promise<void>) {
  const { t } = useI18n();
  const [regions, setRegions] = useState<Region[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function loadRegions() {
      try {
        const data = await fetchRegions();
        if (!cancelled) setRegions(data);
      } catch {
        if (!cancelled) setRegions([]);
      }
    }
    void loadRegions();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<CommunityEventForm, CommunityEvent>({
    emptyForm: emptyCommunityEventForm,
    validate: (form, mode) => validateCommunityEventForm(form, t, mode),
    mapEntityToForm: (ev) => ({
      title: ev.title,
      description: ev.description ?? "",
      eventType: ev.eventType,
      location: ev.location ?? "",
      regionId: ev.regionId ?? NONE,
      eventDate: toDatetimeLocalValue(ev.eventDate),
      maxParticipants:
        ev.maxParticipants != null ? String(ev.maxParticipants) : "",
      registrationAudience: ev.registrationAudience ?? "veteran_only",
      status: ev.status,
    }),
    onCreate: async (form) => {
      await createCommunityEvent(toCreateCommunityEventPayload(form));
    },
    onUpdate: async (id, form) => {
      await updateCommunityEvent(id, toUpdateCommunityEventPayload(form));
    },
    onDelete: async (id) => {
      await deleteCommunityEvent(id);
    },
    toastKeys: {
      createSuccess: "community_events.create_success",
      saveSuccess: "community_events.save_success",
      deleteSuccess: "community_events.delete_success",
      createFailed: "community_events.create_failed",
      saveFailed: "community_events.save_failed",
      deleteFailed: "community_events.delete_failed",
    },
    refresh,
  });

  const openCreate = () => {
    crud.openCreate();
    crud.patchForm({ eventDate: defaultFutureDatetimeLocal() });
  };

  return { crud, regions, openCreate };
}
