import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarIcon, EyeIcon, LayersIcon, MapPinIcon, PencilIcon, Trash2Icon, UsersIcon } from "lucide-react";
import {
  AdminCrudDialogs,
  AdminListPageShell,
  useBulkSelection,
  useListStatusFromUrl,
} from "@/features/admin/_shared/crud";
import {
  AdminImportDialog,
  ImportExcelButton,
  historicalEventsImportConfig,
} from "@/features/admin/_shared/import";
import { EntityFormExtensions } from "@/features/admin/_shared/EntityFormExtensions";
import { HistoricalEventFormFields } from "@/features/admin/historical-events/HistoricalEventFormFields";
import {
  HISTORICAL_EVENT_STATUSES,
  type HistoricalEvent,
} from "@/features/admin/historical-events/historicalEvent.types";
import {
  deleteHistoricalEvent,
  publishHistoricalEvent,
} from "@/features/admin/historical-events/historicalEventsService";
import { historicalEventStatusLabel } from "@/features/admin/historical-events/historicalEventsPage.utils";
import { useHistoricalEventsList } from "@/features/admin/historical-events/useHistoricalEventsList";
import { useHistoricalEventsPageCrud } from "@/features/admin/historical-events/useHistoricalEventsPageCrud";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { ScrollArea } from "@/shared/ui";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import { AdminCardCoverImage } from "@/features/admin/_shared/crud/AdminCardCoverImage";
import { cn } from "@/lib/utils";

function eventYearsLabel(item: HistoricalEvent) {
  return item.yearEnd != null && item.yearEnd !== item.yearStart
    ? `${item.yearStart}-${item.yearEnd}`
    : String(item.yearStart);
}

export function HistoricalEventsPage() {
  const { t, locale } = useI18n();
  const [importOpen, setImportOpen] = useState(false);
  const navigate = useNavigate();
  const list = useHistoricalEventsList();
  const bulk = useBulkSelection();
  useListStatusFromUrl(list, HISTORICAL_EVENT_STATUSES);
  const { crud, periods, regions, tags, handlePublish, handleUnpublish } = useHistoricalEventsPageCrud(
    list.refresh
  );
  const [selectedEventId, setSelectedEventId] = useState("");

  const formatDate = useCallback(
    (iso: string) => formatLocaleDate(iso, locale),
    [locale]
  );

  const selectedRows = list.data.data.filter((row) => bulk.selectedIds.has(row.id));
  const eventBrowserSections = useMemo(() => {
    const grouped = new Map<
      string,
      {
        id: string;
        label: string;
        items: HistoricalEvent[];
      }
    >();

    for (const item of list.data.data) {
      const key = item.periodId ?? "__none__";
      if (!grouped.has(key)) {
        grouped.set(key, {
          id: key,
          label: item.periodName ?? t("historical_events.fields.none"),
          items: [],
        });
      }
      grouped.get(key)!.items.push(item);
    }

    return [...grouped.values()]
      .map((section) => ({
        ...section,
        items: [...section.items].sort(
          (a, b) =>
            a.yearStart - b.yearStart || a.title.localeCompare(b.title, "vi")
        ),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, "vi"));
  }, [list.data.data, t]);

  useEffect(() => {
    if (list.data.data.length === 0) {
      if (selectedEventId) setSelectedEventId("");
      return;
    }
    if (!list.data.data.some((item) => item.id === selectedEventId)) {
      setSelectedEventId(list.data.data[0].id);
    }
  }, [list.data.data, selectedEventId]);

  const selectedEvent =
    list.data.data.find((item) => item.id === selectedEventId) ?? null;
  const selectedPeriodEvents = selectedEvent
    ? list.data.data.filter((item) => item.periodId === selectedEvent.periodId)
    : [];

  const handleBulkPublish = async () => {
    const targets = selectedRows.filter((row) => row.status !== "published");
    if (targets.length === 0) {
      appToast.error(t("admin.bulk.nothing_to_publish"));
      return;
    }
    try {
      await Promise.all(targets.map((row) => publishHistoricalEvent(row.id)));
      appToast.success(t("admin.bulk.publish_success", { count: targets.length }));
      bulk.clear();
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "historical_events.publish_failed"));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return;
    try {
      await Promise.all(selectedRows.map((row) => deleteHistoricalEvent(row.id)));
      appToast.success(t("admin.bulk.delete_success", { count: selectedRows.length }));
      bulk.clear();
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "historical_events.delete_failed"));
    }
  };

  const statusLabel = (status: string) => historicalEventStatusLabel(t, status);

  return (
    <>
    <AdminListPageShell
      title={t("historical_events.page_title")}
      description={t("historical_events.page_description")}
      onCreate={crud.openCreate}
      createLabel={t("historical_events.create_button")}
      headerActions={<ImportExcelButton onClick={() => setImportOpen(true)} />}
      searchPlaceholder={t("historical_events.search_placeholder")}
      list={list}
      renderList={({ data, emptyTitle, emptyDescription }) => {
        if (data.length === 0) {
          return <EmptyState title={emptyTitle} description={emptyDescription} />;
        }

        if (!selectedEvent) {
          return <EmptyState title={emptyTitle} description={emptyDescription} />;
        }

        return (
          <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
            <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
              <CardHeader className="border-b bg-muted/20 pb-3">
                <CardTitle className="text-base">
                  {t("historical_events.workspace.browser_title")}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {t("historical_events.workspace.browser_description")}
                </p>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea orientation="vertical" className="max-h-[760px]">
                  <div className="space-y-4 p-3">
                    {eventBrowserSections.map((section) => (
                      <section key={section.id} className="space-y-2">
                        <div className="flex items-center justify-between gap-2 px-1">
                          <p className="text-xs font-semibold tracking-wide text-muted-foreground">
                            {section.label}
                          </p>
                          <Badge variant="outline" className="rounded-full text-[0.6875rem]">
                            {section.items.length}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          {section.items.map((item) => {
                            const active = item.id === selectedEventId;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setSelectedEventId(item.id)}
                                className={cn(
                                  "flex w-full flex-col items-start gap-1 rounded-2xl border px-3 py-3 text-left transition-colors",
                                  active
                                    ? "border-primary/40 bg-primary/10 shadow-sm"
                                    : "border-border/60 bg-background hover:bg-muted/40"
                                )}
                              >
                                <div className="flex w-full items-start justify-between gap-2">
                                  <p className="line-clamp-2 text-sm font-semibold text-foreground">
                                    {item.title}
                                  </p>
                                  <Badge
                                    variant={item.status === "published" ? "default" : "secondary"}
                                    className="shrink-0 rounded-full text-[0.6875rem]"
                                  >
                                    {statusLabel(item.status)}
                                  </Badge>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                  <span>{eventYearsLabel(item)}</span>
                                  <span>{t("historical_events.fields.view_count")}: {item.viewCount}</span>
                                </div>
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

            <div className="space-y-4">
              <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
                <CardContent className="space-y-6 p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <AdminCardCoverImage
                      url={selectedEvent.imageUrl}
                      alt={selectedEvent.title}
                      className="h-48 w-full rounded-2xl border object-cover lg:h-56 lg:w-80"
                    />
                    <div className="min-w-0 flex-1 space-y-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              selectedEvent.status === "published" ? "default" : "secondary"
                            }
                          >
                            {statusLabel(selectedEvent.status)}
                          </Badge>
                          {selectedEvent.tags.length > 0 ? (
                            <Badge variant="outline">
                              {selectedEvent.tags.length} {t("historical_events.fields.tags")}
                            </Badge>
                          ) : null}
                        </div>
                        <h3 className="text-2xl font-semibold leading-tight text-foreground">
                          {selectedEvent.title}
                        </h3>
                        <p className="font-mono text-xs text-muted-foreground/80">
                          /history/{selectedEvent.slug}
                        </p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <CalendarIcon className="size-3" />
                            {t("historical_events.fields.years")}
                          </p>
                          <p className="mt-1 text-base font-semibold text-foreground">
                            {eventYearsLabel(selectedEvent)}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <LayersIcon className="size-3" />
                            {t("historical_events.fields.period")}
                          </p>
                          <p className="mt-1 text-base font-semibold text-foreground">
                            {selectedEvent.periodName ?? t("historical_events.fields.none")}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <MapPinIcon className="size-3" />
                            {t("historical_events.fields.region")}
                          </p>
                          <p className="mt-1 text-base font-semibold text-foreground">
                            {selectedEvent.regionName ?? t("historical_events.fields.none")}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-border/70 bg-muted/20 p-3">
                          <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                            <EyeIcon className="size-3" />
                            {t("historical_events.fields.view_count")}
                          </p>
                          <p className="mt-1 text-base font-semibold text-foreground">
                            {selectedEvent.viewCount}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {selectedEvent.status === "published" ? (
                          <Button type="button" variant="outline" onClick={() => void handleUnpublish(selectedEvent)}>
                            {t("historical_events.actions.unpublish")}
                          </Button>
                        ) : (
                          <Button type="button" onClick={() => void handlePublish(selectedEvent)}>
                            {t("historical_events.actions.publish")}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            navigate(`/admin/historical-figures?eventId=${selectedEvent.id}`)
                          }
                        >
                          <UsersIcon data-icon="inline-start" />
                          {t("historical_events.actions.figures")}
                        </Button>
                        <Button type="button" variant="outline" onClick={() => crud.openEdit(selectedEvent)}>
                          <PencilIcon data-icon="inline-start" />
                          {t("common.edit")}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => crud.setDeleteTarget(selectedEvent)}
                        >
                          <Trash2Icon data-icon="inline-start" />
                          {t("common.delete")}
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
                    <div className="space-y-4">
                      {selectedEvent.overview ? (
                        <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                          <h4 className="text-sm font-semibold text-foreground">
                            {t("historical_events.fields.overview")}
                          </h4>
                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                            {selectedEvent.overview}
                          </p>
                        </section>
                      ) : null}
                      {selectedEvent.historicalContext ? (
                        <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                          <h4 className="text-sm font-semibold text-foreground">
                            {t("historical_events.fields.historical_context")}
                          </h4>
                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                            {selectedEvent.historicalContext}
                          </p>
                        </section>
                      ) : null}
                      {selectedEvent.keyDevelopments ? (
                        <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                          <h4 className="text-sm font-semibold text-foreground">
                            {t("historical_events.fields.key_developments")}
                          </h4>
                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
                            {selectedEvent.keyDevelopments}
                          </p>
                        </section>
                      ) : null}
                    </div>

                    <div className="space-y-4">
                      <section className="rounded-2xl border border-border/70 bg-muted/15 p-4">
                        <h4 className="text-sm font-semibold text-foreground">
                          {t("historical_events.workspace.same_period")}
                        </h4>
                        <div className="mt-3 space-y-2">
                          {selectedPeriodEvents.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setSelectedEventId(item.id)}
                              className={cn(
                                "flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left transition-colors",
                                item.id === selectedEvent.id
                                  ? "border-primary/40 bg-primary/10"
                                  : "border-border/60 bg-background hover:bg-muted/40"
                              )}
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-medium text-foreground">
                                  {item.title}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                  {eventYearsLabel(item)}
                                </span>
                              </span>
                              <Badge variant="outline" className="shrink-0 rounded-full text-[0.6875rem]">
                                {item.viewCount}
                              </Badge>
                            </button>
                          ))}
                        </div>
                      </section>

                      <section className="rounded-2xl border border-border/70 bg-muted/15 p-4 text-sm text-muted-foreground">
                        <p>
                          {t("historical_events.fields.created_at")}:{" "}
                          <span className="font-medium text-foreground">
                            {formatDate(selectedEvent.createdAt)}
                          </span>
                        </p>
                      </section>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      }}
      emptyTitle={t("historical_events.empty_title")}
      emptyDescription={t("historical_events.empty_description")}
      filterOptions={HISTORICAL_EVENT_STATUSES.map((s) => ({
        value: s,
        label: statusLabel(s),
      }))}
      statusFilterLabel={t("historical_events.fields.status")}
      roleFilterOptions={periods.map((p) => ({ value: p.id, label: p.name }))}
      roleFilterLabel={t("historical_events.fields.period")}
      loadingColumns={4}
      bulkActions={[
        {
          id: "publish",
          label: t("admin.bulk.publish"),
          onClick: () => void handleBulkPublish(),
        },
        {
          id: "delete",
          label: t("admin.bulk.delete"),
          variant: "destructive",
          onClick: () => void handleBulkDelete(),
        },
      ]}
      selectedCount={bulk.selectedCount}
      onClearSelection={bulk.clear}
      selectedIds={bulk.selectedIds}
      onToggleRow={bulk.toggleRow}
      onToggleAll={bulk.toggleAll}
    >
      <AdminCrudDialogs
        crud={crud}
        createTitle={t("historical_events.create_title")}
        editTitle={t("historical_events.edit_title")}
        createDescription={t("historical_events.create_description")}
        editDescription={t("historical_events.edit_description")}
        renderForm={(idPrefix) => (
          <>
            <HistoricalEventFormFields
              idPrefix={idPrefix}
              crud={crud}
              periods={periods}
              regions={regions}
              tags={tags}
              entityId={idPrefix.startsWith("edit") ? crud.editingId : null}
            />
            {idPrefix.startsWith("edit") && crud.editingId ? (
              <EntityFormExtensions
                entityId={crud.editingId}
                entityType="historical_event"
                relatedKind="historical_event"
              />
            ) : null}
          </>
        )}
        formIdPrefix={{ create: "create-he", edit: "edit-he" }}
        deleteDescription={(row) =>
          t("historical_events.delete_description", { name: row.title })
        }
        contentClassName="sm:max-w-2xl"
      />
    </AdminListPageShell>
    <AdminImportDialog
      open={importOpen}
      onOpenChange={setImportOpen}
      onImported={list.refresh}
      {...historicalEventsImportConfig}
    />
    </>
  );
}
