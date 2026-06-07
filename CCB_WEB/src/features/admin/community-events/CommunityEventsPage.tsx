import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
  adminActionsColumn,
} from "@/features/admin/_shared/crud";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { Badge } from "@/ui/badge";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useCommunityEventsList } from "@/features/admin/community-events/useCommunityEventsList";
import { useI18n } from "@/i18n/I18nProvider";
import {
  defaultFutureDatetimeLocal,
  fromDatetimeLocalValue,
  toDatetimeLocalValue,
} from "@/lib/dateTimeForm";
import {
  createCommunityEvent,
  deleteCommunityEvent,
  updateCommunityEvent,
} from "@/features/admin/community-events/communityEventsService";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import {
  EVENT_STATUSES,
  EVENT_TYPES,
  type CommunityEvent,
} from "@/features/admin/community-events/communityEvent.types";
import type { Region } from "@/features/admin/regions/region.types";

const NONE = "__none__";

type EventForm = {
  title: string;
  description: string;
  eventType: string;
  location: string;
  regionId: string;
  eventDate: string;
  maxParticipants: string;
  status: string;
};

const emptyForm: EventForm = {
  title: "",
  description: "",
  eventType: "meeting",
  location: "",
  regionId: NONE,
  eventDate: "",
  maxParticipants: "",
  status: "upcoming",
};

function toCreatePayload(form: EventForm) {
  return {
    title: form.title.trim(),
    description: form.description.trim() || null,
    eventType: form.eventType,
    location: form.location.trim() || null,
    regionId: form.regionId === NONE ? null : form.regionId,
    eventDate: fromDatetimeLocalValue(form.eventDate),
    maxParticipants: form.maxParticipants.trim()
      ? Number(form.maxParticipants)
      : null,
  };
}

function toUpdatePayload(form: EventForm) {
  return {
    ...toCreatePayload(form),
    status: form.status,
  };
}

export function CommunityEventsPage() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const list = useCommunityEventsList();
  const localeTag = locale === "en" ? "en-US" : "vi-VN";

  const [regions, setRegions] = useState<Region[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchRegions();
        if (!cancelled) setRegions(data);
      } catch {
        if (!cancelled) setRegions([]);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<EventForm, CommunityEvent>({
    emptyForm,
    validate: (form, mode = "create") => {
      const errs: Partial<Record<keyof EventForm, string>> = {};
      if (!form.title.trim()) errs.title = t("validation.title_required");
      if (!form.eventType) errs.eventType = t("validation.required");
      if (!form.eventDate) errs.eventDate = t("validation.required");
      if (mode === "create" && form.eventDate) {
        if (new Date(fromDatetimeLocalValue(form.eventDate)) <= new Date()) {
          errs.eventDate = t("validation.event_date_future");
        }
      }
      return errs;
    },
    mapEntityToForm: (ev) => ({
      title: ev.title,
      description: ev.description ?? "",
      eventType: ev.eventType,
      location: ev.location ?? "",
      regionId: ev.regionId ?? NONE,
      eventDate: toDatetimeLocalValue(ev.eventDate),
      maxParticipants:
        ev.maxParticipants != null ? String(ev.maxParticipants) : "",
      status: ev.status,
    }),
    onCreate: async (form) => {
      await createCommunityEvent(toCreatePayload(form));
    },
    onUpdate: async (id, form) => {
      await updateCommunityEvent(id, toUpdatePayload(form));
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
    refresh: list.refresh,
  });

  const openCreate = () => {
    crud.openCreate();
    crud.patchForm({ eventDate: defaultFutureDatetimeLocal() });
  };

  const typeLabel = (type: string) => {
    const key = `community_events.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

  const statusLabel = (status: string) => {
    const key = `community_events.status.${status}`;
    const label = t(key);
    return label === key ? status : label;
  };

  const formatEventDate = (iso: string) =>
    new Date(iso).toLocaleString(localeTag, {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const renderForm = (idPrefix: string) => {
    const showStatus = idPrefix.startsWith("edit");
    return (
      <>
        <FormField
          label={t("community_events.fields.title")}
          htmlFor={`${idPrefix}-title`}
          error={crud.fieldErrors.title}
        >
          <Input
            id={`${idPrefix}-title`}
            aria-invalid={!!crud.fieldErrors.title}
            value={crud.form.title}
            onChange={(e) => crud.patchForm({ title: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("community_events.fields.event_type")}
          htmlFor={`${idPrefix}-type`}
          error={crud.fieldErrors.eventType}
        >
          <Select
            value={crud.form.eventType}
            onValueChange={(eventType) => crud.patchForm({ eventType })}
          >
            <SelectTrigger
              id={`${idPrefix}-type`}
              aria-invalid={!!crud.fieldErrors.eventType}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EVENT_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {typeLabel(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField
          label={t("community_events.fields.event_date")}
          htmlFor={`${idPrefix}-date`}
          error={crud.fieldErrors.eventDate}
        >
          <Input
            id={`${idPrefix}-date`}
            type="datetime-local"
            aria-invalid={!!crud.fieldErrors.eventDate}
            value={crud.form.eventDate}
            onChange={(e) => crud.patchForm({ eventDate: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("community_events.fields.location")}
          htmlFor={`${idPrefix}-loc`}
        >
          <Input
            id={`${idPrefix}-loc`}
            value={crud.form.location}
            onChange={(e) => crud.patchForm({ location: e.target.value })}
          />
        </FormField>
        <FormField
          label={t("community_events.fields.region")}
          htmlFor={`${idPrefix}-region`}
        >
          <Select
            value={crud.form.regionId}
            onValueChange={(regionId) => crud.patchForm({ regionId })}
          >
            <SelectTrigger id={`${idPrefix}-region`}>
              <SelectValue placeholder={t("community_events.fields.region_none")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>
                {t("community_events.fields.region_none")}
              </SelectItem>
              {regions.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
        <FormField
          label={t("community_events.fields.max_participants")}
          htmlFor={`${idPrefix}-max`}
        >
          <Input
            id={`${idPrefix}-max`}
            type="number"
            min={1}
            value={crud.form.maxParticipants}
            onChange={(e) =>
              crud.patchForm({ maxParticipants: e.target.value })
            }
          />
        </FormField>
        <FormField
          label={t("community_events.fields.description")}
          htmlFor={`${idPrefix}-desc`}
        >
          <Textarea
            id={`${idPrefix}-desc`}
            rows={3}
            value={crud.form.description}
            onChange={(e) => crud.patchForm({ description: e.target.value })}
          />
        </FormField>
        {showStatus ? (
          <FormField
            label={t("community_events.fields.status")}
            htmlFor={`${idPrefix}-status`}
          >
            <Select
              value={crud.form.status}
              onValueChange={(status) => crud.patchForm({ status })}
            >
              <SelectTrigger id={`${idPrefix}-status`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {EVENT_STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {statusLabel(s)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
        ) : null}
      </>
    );
  };

  const columns = useMemo<ColumnDef<CommunityEvent, unknown>[]>(
    () => [
      {
        accessorKey: "title",
        header: t("community_events.fields.title"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">
              {typeLabel(row.original.eventType)}
            </span>
          </div>
        ),
      },
      {
        id: "eventDate",
        header: t("community_events.fields.event_date"),
        cell: ({ row }) => formatEventDate(row.original.eventDate),
      },
      {
        id: "participants",
        header: t("community_events.fields.participants"),
        cell: ({ row }) => {
          const max = row.original.maxParticipants;
          const cur = row.original.currentParticipants;
          return max != null ? `${cur} / ${max}` : String(cur);
        },
      },
      {
        accessorKey: "status",
        header: t("community_events.fields.status"),
        cell: ({ row }) => (
          <Badge variant="secondary">{statusLabel(row.original.status)}</Badge>
        ),
      },
      adminActionsColumn<CommunityEvent>({
        t,
        entityName: t("community_events.entity_name"),
        onEdit: crud.openEdit,
        onDelete: crud.setDeleteTarget,
        moreActions: (row) => [
          {
            label: t("community_events.actions.registrations"),
            onClick: () =>
              navigate(`/admin/event-registrations?eventId=${row.id}`),
          },
        ],
      }),
    ],
    [t, localeTag, navigate, crud.openEdit]
  );

  return (
    <AdminListPageShell
      title={t("community_events.page_title")}
      description={t("community_events.page_description")}
      onCreate={openCreate}
      createLabel={t("community_events.create_button")}
      searchPlaceholder={t("community_events.search_placeholder")}
      list={list}
      columns={columns}
      emptyTitle={t("community_events.empty_title")}
      emptyDescription={t("community_events.empty_description")}
      filterOptions={EVENT_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      loadingColumns={5}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("community_events.create_title")}
        editTitle={t("community_events.edit_title")}
        renderForm={renderForm}
        formIdPrefix={{ create: "create-event", edit: "edit-event" }}
        deleteDescription={(row) =>
          t("community_events.delete_description", { name: row.title })
        }
        contentClassName="sm:max-w-lg"
      />
    </AdminListPageShell>
  );
}
