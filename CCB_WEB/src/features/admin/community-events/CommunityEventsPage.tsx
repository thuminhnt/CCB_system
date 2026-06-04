import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import {
  AdminListPageShell,
  CreateEditDialog,
  DeleteConfirmDialog,
  FormField,
  TableRowActions,
} from "@/features/admin/_shared/crud";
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
import { formatApiError, parseApiFieldErrors } from "@/lib/apiError";
import { patchFieldErrors } from "@/lib/crudForm";
import { appToast } from "@/lib/appToast";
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

type FieldErrors = Partial<Record<keyof EventForm, string>>;

const emptyCreateForm = (): EventForm => ({
  title: "",
  description: "",
  eventType: "meeting",
  location: "",
  regionId: NONE,
  eventDate: defaultFutureDatetimeLocal(),
  maxParticipants: "",
  status: "upcoming",
});

export function CommunityEventsPage() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const list = useCommunityEventsList();
  const localeTag = locale === "en" ? "en-US" : "vi-VN";

  const [regions, setRegions] = useState<Region[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventForm>(emptyCreateForm());
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CommunityEvent | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchRegions()
      .then(setRegions)
      .catch(() => setRegions([]));
  }, []);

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

  const patchForm = (patch: Partial<EventForm>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((errs) => patchFieldErrors(errs, patch));
  };

  const validate = (isCreate: boolean): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.title.trim()) errs.title = t("validation.title_required");
    if (!form.eventType) errs.eventType = t("validation.required");
    if (!form.eventDate) errs.eventDate = t("validation.required");
    if (isCreate && form.eventDate) {
      if (new Date(fromDatetimeLocalValue(form.eventDate)) <= new Date()) {
        errs.eventDate = t("validation.event_date_future");
      }
    }
    return errs;
  };

  const toCreatePayload = () => ({
    title: form.title.trim(),
    description: form.description.trim() || null,
    eventType: form.eventType,
    location: form.location.trim() || null,
    regionId: form.regionId === NONE ? null : form.regionId,
    eventDate: fromDatetimeLocalValue(form.eventDate),
    maxParticipants: form.maxParticipants.trim()
      ? Number(form.maxParticipants)
      : null,
  });

  const toUpdatePayload = () => ({
    title: form.title.trim(),
    description: form.description.trim() || null,
    eventType: form.eventType,
    location: form.location.trim() || null,
    regionId: form.regionId === NONE ? null : form.regionId,
    eventDate: fromDatetimeLocalValue(form.eventDate),
    maxParticipants: form.maxParticipants.trim()
      ? Number(form.maxParticipants)
      : null,
    status: form.status,
  });

  const openCreate = () => {
    setForm(emptyCreateForm());
    setFieldErrors({});
    setCreateOpen(true);
  };

  const openEdit = (ev: CommunityEvent) => {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      description: ev.description ?? "",
      eventType: ev.eventType,
      location: ev.location ?? "",
      regionId: ev.regionId ?? NONE,
      eventDate: toDatetimeLocalValue(ev.eventDate),
      maxParticipants:
        ev.maxParticipants != null ? String(ev.maxParticipants) : "",
      status: ev.status,
    });
    setFieldErrors({});
    setEditOpen(true);
  };

  const submitCreate = async () => {
    const clientErrors = validate(true);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await createCommunityEvent(toCreatePayload());
      setCreateOpen(false);
      appToast.success("community_events.create_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "community_events.create_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const submitEdit = async () => {
    if (!editingId) return;
    const clientErrors = validate(false);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFieldErrors({});
    try {
      await updateCommunityEvent(editingId, toUpdatePayload());
      setEditOpen(false);
      appToast.success("community_events.save_success");
      await list.refresh();
    } catch (e) {
      const parsed = parseApiFieldErrors(e, t);
      const { _form, ...fields } = parsed;
      if (Object.keys(fields).length > 0) setFieldErrors(fields);
      if (_form || Object.keys(fields).length === 0) {
        appToast.error(formatApiError(e, t, "community_events.save_failed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCommunityEvent(deleteTarget.id);
      setDeleteTarget(null);
      appToast.success("community_events.delete_success");
      await list.refresh();
    } catch (e) {
      appToast.error(formatApiError(e, t, "community_events.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  const formFields = (idPrefix: string, showStatus: boolean) => (
    <>
      <FormField
        label={t("community_events.fields.title")}
        htmlFor={`${idPrefix}-title`}
        error={fieldErrors.title}
      >
        <Input
          id={`${idPrefix}-title`}
          aria-invalid={!!fieldErrors.title}
          value={form.title}
          onChange={(e) => patchForm({ title: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_events.fields.event_type")}
        htmlFor={`${idPrefix}-type`}
        error={fieldErrors.eventType}
      >
        <Select
          value={form.eventType}
          onValueChange={(eventType) => patchForm({ eventType })}
        >
          <SelectTrigger id={`${idPrefix}-type`} aria-invalid={!!fieldErrors.eventType}>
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
        error={fieldErrors.eventDate}
      >
        <Input
          id={`${idPrefix}-date`}
          type="datetime-local"
          aria-invalid={!!fieldErrors.eventDate}
          value={form.eventDate}
          onChange={(e) => patchForm({ eventDate: e.target.value })}
        />
      </FormField>
      <FormField label={t("community_events.fields.location")} htmlFor={`${idPrefix}-loc`}>
        <Input
          id={`${idPrefix}-loc`}
          value={form.location}
          onChange={(e) => patchForm({ location: e.target.value })}
        />
      </FormField>
      <FormField label={t("community_events.fields.region")} htmlFor={`${idPrefix}-region`}>
        <Select
          value={form.regionId}
          onValueChange={(regionId) => patchForm({ regionId })}
        >
          <SelectTrigger id={`${idPrefix}-region`}>
            <SelectValue placeholder={t("community_events.fields.region_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("community_events.fields.region_none")}</SelectItem>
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
          value={form.maxParticipants}
          onChange={(e) => patchForm({ maxParticipants: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("community_events.fields.description")}
        htmlFor={`${idPrefix}-desc`}
      >
        <Textarea
          id={`${idPrefix}-desc`}
          rows={3}
          value={form.description}
          onChange={(e) => patchForm({ description: e.target.value })}
        />
      </FormField>
      {showStatus ? (
        <FormField label={t("community_events.fields.status")} htmlFor={`${idPrefix}-status`}>
          <Select
            value={form.status}
            onValueChange={(status) => patchForm({ status })}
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
      {
        id: "actions",
        header: () => <span className="sr-only">{t("common.more_actions")}</span>,
        cell: ({ row }) => (
          <TableRowActions
            entityName={t("community_events.entity_name")}
            onEdit={() => openEdit(row.original)}
            onDelete={() => setDeleteTarget(row.original)}
            moreActions={[
              {
                label: t("community_events.actions.registrations"),
                onClick: () =>
                  navigate(
                    `/admin/event-registrations?eventId=${row.original.id}`
                  ),
              },
            ]}
          />
        ),
      },
    ],
    [t, localeTag, navigate]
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
      <CreateEditDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        title={t("community_events.create_title")}
        onSubmit={() => void submitCreate()}
        isSubmitting={submitting}
      >
        {formFields("create-event", false)}
      </CreateEditDialog>

      <CreateEditDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        mode="edit"
        title={t("community_events.edit_title")}
        onSubmit={() => void submitEdit()}
        isSubmitting={submitting}
      >
        {formFields("edit-event", true)}
      </CreateEditDialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? t("community_events.delete_description", {
                name: deleteTarget.title,
              })
            : undefined
        }
        onConfirm={() => void confirmDelete()}
        isDeleting={deleting}
      />
    </AdminListPageShell>
  );
}
