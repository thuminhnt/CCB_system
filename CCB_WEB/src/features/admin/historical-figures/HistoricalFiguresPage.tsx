import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarIcon, Link2Icon, PencilIcon, Trash2Icon, UsersIcon } from "lucide-react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  FormField,
} from "@/features/admin/_shared/crud";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { ImageUrlField } from "@/features/admin/_shared/ImageUrlField";
import {
  AdminImportDialog,
  ImportExcelButton,
  historicalFiguresImportConfig,
} from "@/features/admin/_shared/import";
import { useAdminCrudForm } from "@/features/admin/_shared/crud/useAdminCrudForm";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Textarea } from "@/ui/textarea";
import { useHistoricalFiguresAllList } from "@/features/admin/historical-figures/useHistoricalFiguresAllList";
import { useI18n } from "@/i18n/I18nProvider";
import { useHistoricalEventsPicker } from "@/features/admin/historical-events/useHistoricalEventsPicker";
import {
  createHistoricalFigure,
  deleteHistoricalFigure,
  updateHistoricalFigure,
} from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { ScrollArea } from "@/shared/ui";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { cn } from "@/lib/utils";

const NONE = "__none__";

type FigureForm = {
  name: string;
  biography: string;
  roleInEvent: string;
  imageUrl: string;
  veteranId: string;
};

const emptyForm: FigureForm = {
  name: "",
  biography: "",
  roleInEvent: "",
  imageUrl: "",
  veteranId: NONE,
};

function toPayload(form: FigureForm) {
  return {
    name: form.name.trim(),
    biography: form.biography.trim() || null,
    roleInEvent: form.roleInEvent.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    veteranId: form.veteranId === NONE ? null : form.veteranId,
  };
}

export function HistoricalFiguresPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const [searchParams] = useSearchParams();
  const [eventFilterId, setEventFilterId] = useState(
    () => searchParams.get("eventId") ?? ""
  );
  const { events } = useHistoricalEventsPicker(searchParams);
  const list = useHistoricalFiguresAllList(eventFilterId || undefined, true);
  const [veterans, setVeterans] = useState<Veteran[]>([]);
  const [selectedFigureId, setSelectedFigureId] = useState("");

  useEffect(() => {
    let cancelled = false;
    void fetchVeterans({ page: 1, pageSize: 100 })
      .then((res) => {
        if (!cancelled) setVeterans(res.data);
      })
      .catch(() => {
        if (!cancelled) setVeterans([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const crud = useAdminCrudForm<FigureForm, HistoricalFigure>({
    emptyForm,
    validate: (form) => {
      const errs: Partial<Record<keyof FigureForm, string>> = {};
      if (!form.name.trim()) errs.name = t("validation.name_required");
      return errs;
    },
    mapEntityToForm: (row) => ({
      name: row.name,
      biography: row.biography ?? "",
      roleInEvent: row.roleInEvent ?? "",
      imageUrl: row.imageUrl ?? "",
      veteranId: row.veteranId ?? NONE,
    }),
    onCreate: async (form) => {
      if (!eventFilterId) return;
      await createHistoricalFigure({
        historicalEventId: eventFilterId,
        ...toPayload(form),
      });
    },
    onUpdate: async (id, form) => {
      await updateHistoricalFigure(id, toPayload(form));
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

  const canCreate = !!eventFilterId;

  const openCreate = () => {
    if (!eventFilterId) return;
    crud.openCreate();
  };

  const renderForm = (idPrefix: string) => (
    <>
      <FormField
        label={t("historical_figures.fields.name")}
        htmlFor={`${idPrefix}-name`}
        error={crud.fieldErrors.name}
      >
        <Input
          id={`${idPrefix}-name`}
          aria-invalid={!!crud.fieldErrors.name}
          value={crud.form.name}
          onChange={(e) => crud.patchForm({ name: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.image_url")}
        htmlFor={`${idPrefix}-imageUrl`}
      >
        <ImageUrlField
          id={`${idPrefix}-imageUrl`}
          placeholder={t("historical_figures.fields.image_url_hint")}
          value={crud.form.imageUrl}
          onChange={(imageUrl) => crud.patchForm({ imageUrl })}
          entityId={idPrefix.startsWith("edit") ? (crud.editingId ?? undefined) : undefined}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.role")}
        htmlFor={`${idPrefix}-role`}
      >
        <Input
          id={`${idPrefix}-role`}
          value={crud.form.roleInEvent}
          onChange={(e) => crud.patchForm({ roleInEvent: e.target.value })}
        />
      </FormField>
      <FormField
        label={t("historical_figures.fields.veteran")}
        htmlFor={`${idPrefix}-veteran`}
      >
        <Select
          value={crud.form.veteranId}
          onValueChange={(veteranId) => crud.patchForm({ veteranId })}
        >
          <SelectTrigger id={`${idPrefix}-veteran`}>
            <SelectValue placeholder={t("historical_figures.fields.veteran_none")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>{t("historical_figures.fields.veteran_none")}</SelectItem>
            {veterans.map((v) => (
              <SelectItem key={v.id} value={v.id}>
                {v.fullName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>
      <FormField
        label={t("historical_figures.fields.biography")}
        htmlFor={`${idPrefix}-bio`}
      >
        <Textarea
          id={`${idPrefix}-bio`}
          rows={4}
          value={crud.form.biography}
          onChange={(e) => crud.patchForm({ biography: e.target.value })}
        />
      </FormField>
    </>
  );

  const showEventColumn = !eventFilterId;
  const figuresByEvent = useMemo(() => {
    const grouped = new Map<
      string,
      {
        eventId: string;
        eventTitle: string;
        items: HistoricalFigure[];
      }
    >();

    for (const item of list.data.data) {
      const eventId = item.historicalEventId || "__none__";
      const eventTitle = item.eventTitle ?? t("historical_figures.select_event");
      if (!grouped.has(eventId)) {
        grouped.set(eventId, { eventId, eventTitle, items: [] });
      }
      grouped.get(eventId)!.items.push(item);
    }

    return [...grouped.values()].map((group) => ({
      ...group,
      items: [...group.items].sort((a, b) => a.name.localeCompare(b.name, "vi")),
    }));
  }, [list.data.data, t]);

  useEffect(() => {
    if (list.data.data.length === 0) {
      if (selectedFigureId) setSelectedFigureId("");
      return;
    }
    if (!list.data.data.some((item) => item.id === selectedFigureId)) {
      setSelectedFigureId(list.data.data[0].id);
    }
  }, [list.data.data, selectedFigureId]);

  const selectedFigure =
    list.data.data.find((item) => item.id === selectedFigureId) ?? null;
  const relatedFigures = selectedFigure
    ? list.data.data.filter(
        (item) => item.historicalEventId === selectedFigure.historicalEventId
      )
    : [];

  const formatDate = useCallback(
    (iso: string) => formatLocaleDate(iso, locale),
    [locale]
  );

  const eventSelector = (
    <Select
      value={eventFilterId || "__all__"}
      onValueChange={(value) => {
        setEventFilterId(value === "__all__" ? "" : value);
        setSelectedFigureId("");
      }}
    >
      <SelectTrigger
        id="figure-event-filter"
        className="w-full min-w-[180px] sm:w-[220px]"
        aria-label={t("historical_figures.filter_event")}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">{t("historical_figures.all_events")}</SelectItem>
        {events.map((ev) => (
          <SelectItem key={ev.id} value={ev.id}>
            {ev.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <>
    <AdminListPageShell
      title={t("historical_figures.page_title")}
      onCreate={canCreate ? openCreate : undefined}
      createLabel={t("historical_figures.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("historical_figures.search_placeholder")}
      list={list}
      renderList={({ data, emptyTitle, emptyDescription }) => {
        if (data.length === 0) {
          return <EmptyState title={emptyTitle} description={emptyDescription} />;
        }

        if (!selectedFigure) {
          return <EmptyState title={emptyTitle} description={emptyDescription} />;
        }

        return (
          <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
            <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
              <CardHeader className="border-b bg-muted/20 pb-3">
                <CardTitle className="text-base">
                  {t("historical_figures.workspace.browser_title")}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t("historical_figures.workspace.browser_description")}
                </p>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea orientation="vertical" className="max-h-[760px]">
                  <div className="space-y-4 p-3">
                    {figuresByEvent.map((group) => (
                      <section key={group.eventId} className="space-y-2">
                        <div className="flex items-center justify-between gap-2 px-1">
                          <p className="line-clamp-2 text-xs font-semibold tracking-wide text-muted-foreground">
                            {group.eventTitle}
                          </p>
                          <Badge variant="outline" className="rounded-full text-[0.6875rem]">
                            {group.items.length}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          {group.items.map((item) => {
                            const active = item.id === selectedFigureId;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelectedFigureId(item.id)}
                                className={cn(
                                  "flex w-full items-start gap-3 rounded-2xl border px-3 py-3 text-left transition-colors",
                                  active
                                    ? "border-primary/40 bg-primary/10 shadow-sm"
                                    : "border-border/60 bg-background hover:bg-muted/40"
                                )}
                              >
                                <AdminCardCoverImage
                                  url={item.imageUrl}
                                  alt={item.name}
                                  className="size-14 rounded-xl border object-cover"
                                />
                                <span className="min-w-0 flex-1">
                                  <span className="block line-clamp-2 text-sm font-semibold text-foreground">
                                    {item.name}
                                  </span>
                                  <span className="mt-1 block line-clamp-2 text-xs text-muted-foreground">
                                    {item.roleInEvent || item.veteranName || t("historical_figures.fields.veteran_none")}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
              <CardContent className="space-y-6 p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <AdminCardCoverImage
                    url={selectedFigure.imageUrl}
                    alt={selectedFigure.name}
                    className="h-48 w-full rounded-2xl border object-cover lg:h-56 lg:w-72"
                  />
                  <div className="min-w-0 flex-1 space-y-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {selectedFigure.eventTitle ? (
                          <Badge variant="secondary">{selectedFigure.eventTitle}</Badge>
                        ) : null}
                        {selectedFigure.veteranName ? (
                          <Badge variant="outline">{selectedFigure.veteranName}</Badge>
                        ) : null}
                      </div>
                      <h3 className="text-2xl font-semibold leading-tight text-foreground">
                        {selectedFigure.name}
                      </h3>
                      {selectedFigure.roleInEvent ? (
                        <p className="text-sm text-muted-foreground">
                          {selectedFigure.roleInEvent}
                        </p>
                      ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <UsersIcon className="size-3" />
                          {t("historical_figures.fields.event")}
                        </p>
                        <p className="mt-1 text-base font-semibold text-foreground">
                          {selectedFigure.eventTitle ?? t("historical_figures.select_event")}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Link2Icon className="size-3" />
                          {t("historical_figures.fields.veteran")}
                        </p>
                        <p className="mt-1 text-base font-semibold text-foreground">
                          {selectedFigure.veteranName ?? t("historical_figures.fields.veteran_none")}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarIcon className="size-3" />
                          {t("historical_figures.fields.created_at")}
                        </p>
                        <p className="mt-1 text-base font-semibold text-foreground">
                          {formatDate(selectedFigure.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Button type="button" variant="outline" onClick={() => crud.openEdit(selectedFigure)}>
                        <PencilIcon data-icon="inline-start" />
                        {t("common.edit")}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => crud.setDeleteTarget(selectedFigure)}
                      >
                        <Trash2Icon data-icon="inline-start" />
                        {t("common.delete")}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
                  <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                    <h4 className="text-sm font-semibold text-foreground">
                      {t("historical_figures.fields.biography")}
                    </h4>
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                      {selectedFigure.biography?.trim() || t("historical_figures.workspace.empty_biography")}
                    </p>
                  </section>

                  <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                    <h4 className="text-sm font-semibold text-foreground">
                      {t("historical_figures.workspace.same_event")}
                    </h4>
                    <div className="mt-3 space-y-2">
                      {relatedFigures.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedFigureId(item.id)}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-colors",
                            item.id === selectedFigure.id
                              ? "border-primary/40 bg-primary/10"
                              : "border-border/60 bg-background hover:bg-muted/40"
                          )}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-foreground">
                              {item.name}
                            </span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {item.roleInEvent || t("historical_figures.fields.veteran_none")}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      }}
      emptyTitle={t("historical_figures.empty_title")}
      emptyDescription={t("historical_figures.empty_description")}
      toolbarInlineExtra={eventSelector}
      loadingColumns={showEventColumn ? 4 : 3}
    >
      <AdminCrudDialogs<HistoricalFigure>
        crud={crud}
        createTitle={t("historical_figures.create_title")}
        editTitle={t("historical_figures.edit_title")}
        renderForm={(idPrefix) => (
          <>
            {renderForm(idPrefix)}
            {idPrefix.startsWith("edit") && crud.editingId ? (
              <EntityFormExtensions
                entityId={crud.editingId}
                entityType="historical_figure"
              />
            ) : null}
          </>
        )}
        formIdPrefix={{ create: "create-figure", edit: "edit-figure" }}
        deleteDescription={(row) =>
          t("historical_figures.delete_description", { name: row.name })
        }
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...historicalFiguresImportConfig}
    />
    </>
  );
}
