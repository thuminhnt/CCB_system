import { useEffect, useMemo, useRef, useState } from "react";
import { UploadIcon, LinkIcon } from "lucide-react";
import { AdminListPageShell, DeleteConfirmDialog } from "@/features/admin/_shared/crud";
import { MediaCardGrid } from "@/features/admin/media/MediaCardGrid";
import { SegmentToggle } from "@/shared/ui";
import { Button } from "@/ui/button";
import { Badge } from "@/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { useMediaLibraryPage } from "@/features/admin/media/useMediaLibraryPage";
import { deleteMediaFile } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import { LinkExternalMediaDialog } from "@/features/admin/media/LinkExternalMediaDialog";
import { AssignMediaDialog } from "@/shared/media/AssignMediaDialog";
import { UploadMediaDialog } from "@/shared/media/UploadMediaDialog";
import { formatEventYearLabel } from "@/features/user/library/libraryEventGrouping";
import { formatAdminPeriodYearLabel } from "@/features/admin/media/adminMediaGrouping";
import { ScrollArea } from "@/shared/ui";
import { cn } from "@/lib/utils";

type MediaViewMode = "grouped" | "all";
type MediaScope = "all" | "unassigned" | "historical_event" | "historical_figure";

const NONE = "__none__";

export function MediaPage() {
  const { t, locale } = useI18n();
  const list = useMediaLibraryPage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = useState<MediaViewMode>("all");
  const [scope, setScope] = useState<MediaScope>("unassigned");
  const [contextId, setContextId] = useState<string>(NONE);
  const [pendingUploadFile, setPendingUploadFile] = useState<File | null>(null);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaFile | null>(null);
  const [assignTarget, setAssignTarget] = useState<MediaFile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredMedia = useMemo(() => {
    return list.data.data.filter((file) => {
      if (scope === "all") return true;
      if (scope === "unassigned") return !file.entityType;
      if (file.entityType !== scope) return false;
      if (contextId === NONE) return true;
      return file.entityId === contextId;
    });
  }, [contextId, list.data.data, scope]);

  const flatMedia = useMemo(
    () =>
      [...filteredMedia].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [filteredMedia]
  );

  const contextOptions =
    scope === "historical_event"
      ? list.events.map((event) => ({ id: event.id, label: event.title }))
      : scope === "historical_figure"
        ? list.figures.map((figure) => ({ id: figure.id, label: figure.name }))
        : [];

  const eventMediaCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const file of list.data.data) {
      if (file.entityType !== "historical_event" || !file.entityId) continue;
      counts.set(file.entityId, (counts.get(file.entityId) ?? 0) + 1);
    }
    return counts;
  }, [list.data.data]);

  const figureMediaCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const file of list.data.data) {
      if (file.entityType !== "historical_figure" || !file.entityId) continue;
      counts.set(file.entityId, (counts.get(file.entityId) ?? 0) + 1);
    }
    return counts;
  }, [list.data.data]);

  const eventBrowserSections = useMemo(() => {
    const periodMap = new Map<
      string,
      {
        id: string;
        name: string;
        range: string | null;
        yearStart: number;
        entries: Array<{
          id: string;
          title: string;
          yearLabel: string;
          mediaCount: number;
        }>;
      }
    >();

    for (const event of list.events) {
      const mediaCount = eventMediaCounts.get(event.id) ?? 0;
      if (mediaCount === 0) continue;
      const periodId = event.periodId ?? "__uncategorized__";
      const range = formatAdminPeriodYearLabel(event.yearStart, event.yearEnd ?? null);
      if (!periodMap.has(periodId)) {
        periodMap.set(periodId, {
          id: periodId,
          name: event.periodName ?? t("media_library.uncategorized_period"),
          range,
          yearStart: event.yearStart,
          entries: [],
        });
      }
      periodMap.get(periodId)!.entries.push({
        id: event.id,
        title: event.title,
        yearLabel: formatEventYearLabel(event),
        mediaCount,
      });
    }

    return [...periodMap.values()]
      .map((section) => ({
        ...section,
        entries: [...section.entries].sort(
          (a, b) => a.yearLabel.localeCompare(b.yearLabel) || a.title.localeCompare(b.title, "vi")
        ),
      }))
      .sort((a, b) => a.yearStart - b.yearStart || a.name.localeCompare(b.name, "vi"));
  }, [eventMediaCounts, list.events, t]);

  const figureBrowserEntries = useMemo(() => {
    return list.figures
      .map((figure) => ({
        ...figure,
        mediaCount: figureMediaCounts.get(figure.id) ?? 0,
      }))
      .filter((figure) => figure.mediaCount > 0)
      .sort(
        (a, b) =>
          (a.eventTitle ?? "").localeCompare(b.eventTitle ?? "", "vi") ||
          a.name.localeCompare(b.name, "vi")
      );
  }, [figureMediaCounts, list.figures]);

  useEffect(() => {
    if (scope === "unassigned" && viewMode === "grouped") {
      setViewMode("all");
    }
  }, [scope, viewMode]);

  useEffect(() => {
    if (viewMode !== "grouped") return;
    if (scope === "historical_figure") {
      if (figureBrowserEntries.length === 0) {
        if (contextId !== NONE) setContextId(NONE);
        return;
      }
      if (!figureBrowserEntries.some((entry) => entry.id === contextId)) {
        setContextId(figureBrowserEntries[0].id);
      }
      return;
    }

    if (scope === "all" || scope === "historical_event") {
      const allEventIds = eventBrowserSections.flatMap((section) => section.entries.map((entry) => entry.id));
      if (allEventIds.length === 0) {
        if (contextId !== NONE) setContextId(NONE);
        return;
      }
      if (!allEventIds.includes(contextId)) {
        setContextId(allEventIds[0]);
      }
    }
  }, [contextId, eventBrowserSections, figureBrowserEntries, scope, viewMode]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPendingUploadFile(file);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteMediaFile(deleteTarget.id);
      appToast.success(t("media_library.delete_success"));
      setDeleteTarget(null);
      await list.refresh();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "media_library.delete_failed"));
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (iso: string) => formatLocaleDateTime(iso, locale);
  const emptyTitle = t("media_library.empty_title");
  const emptyDescription = t("media_library.empty_description");
  const unassignedEmptyTitle = t("media_library.unassigned_empty_title");
  const unassignedEmptyDescription = t("media_library.unassigned_empty_description");

  const contextFilter =
    scope === "historical_event" || scope === "historical_figure" ? (
      <Select value={contextId} onValueChange={setContextId}>
        <SelectTrigger className="w-full min-w-[200px] sm:w-[260px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NONE}>{t("common.all")}</SelectItem>
          {contextOptions.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : null;

  const totalCount = list.data.data.length;
  const unassignedCount = list.data.data.filter((file) => !file.entityType).length;
  const eventCount = [...eventMediaCounts.values()].filter((count) => count > 0).length;
  const figureCount = [...figureMediaCounts.values()].filter((count) => count > 0).length;

  const selectedEvent = list.events.find((event) => event.id === contextId) ?? null;
  const selectedFigure = list.figures.find((figure) => figure.id === contextId) ?? null;
  const selectedEventMedia = selectedEvent
    ? filteredMedia.filter(
        (file) => file.entityType === "historical_event" && file.entityId === selectedEvent.id
      )
    : [];
  const selectedFigureMedia = selectedFigure
    ? filteredMedia.filter(
        (file) => file.entityType === "historical_figure" && file.entityId === selectedFigure.id
      )
    : [];

  const scopeCards = [
    {
      value: "all" as MediaScope,
      label: t("media_library.scope_all"),
      count: totalCount,
      hint: t("media_library.view_all"),
    },
    {
      value: "unassigned" as MediaScope,
      label: t("entity_types.unassigned"),
      count: unassignedCount,
      hint: t("media_library.unassigned_scope_hint"),
    },
    {
      value: "historical_event" as MediaScope,
      label: t("entity_types.historical_event"),
      count: eventCount,
      hint: t("media_library.view_grouped"),
    },
    {
      value: "historical_figure" as MediaScope,
      label: t("entity_types.historical_figure"),
      count: figureCount,
      hint: t("media_library.figure_hint"),
    },
  ];

  const activeScopeHint =
    scope === "unassigned"
      ? t("media_library.unassigned_upload_hint")
      : scope === "historical_figure"
        ? t("media_library.figure_hint")
        : t("media_library.upload_hint");

  const uploadToolbar = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept="image/*,video/*,.pdf"
          onChange={(e) => void handleUpload(e)}
        />
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium tracking-wide text-muted-foreground">
              {activeScopeHint}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={pendingUploadFile != null}
            >
              <UploadIcon data-icon="inline-start" />
              {t("media_library.upload_button")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setLinkDialogOpen(true)}
              disabled={pendingUploadFile != null}
            >
              <LinkIcon data-icon="inline-start" />
              {t("media_library.link_button")}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {scopeCards.map((item) => {
          const active = scope === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => {
                setScope(item.value);
                setContextId(NONE);
                if (item.value === "unassigned") {
                  setViewMode("all");
                }
              }}
              className={cn(
                "flex min-h-28 flex-col justify-between rounded-2xl border px-4 py-3 text-left transition-colors",
                active
                  ? "border-primary/45 bg-primary/10 shadow-sm"
                  : item.value === "unassigned" && item.count > 0
                    ? "border-dashed border-primary/35 bg-primary/5 hover:bg-primary/10"
                    : "border-border/70 bg-card hover:bg-muted/30"
              )}
              aria-pressed={active}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  <Badge variant={active ? "default" : "secondary"} className="rounded-full">
                    {item.count}
                  </Badge>
                </div>
                <p className="line-clamp-2 text-xs text-muted-foreground">
                  {item.hint}
                </p>
              </div>
              <p className="pt-3 text-2xl font-semibold tabular-nums text-foreground">
                {item.count}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-muted/20 p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          {scope !== "unassigned" ? (
            <SegmentToggle
              value={viewMode}
              onChange={setViewMode}
              ariaLabel={t("media_library.view_mode_label")}
              options={[
                { value: "grouped", label: t("media_library.view_grouped") },
                { value: "all", label: t("media_library.view_all") },
              ]}
            />
          ) : null}
          {contextFilter ? <div className="min-w-[260px] flex-1 lg:max-w-[720px]">{contextFilter}</div> : null}
        </div>
        <p className="text-xs text-muted-foreground lg:text-right">
          {t("media_library.item_count", { count: flatMedia.length })} • {t("entity_types.unassigned")}{" "}
          {unassignedCount} • {t("entity_types.historical_event")} {eventCount} •{" "}
          {t("entity_types.historical_figure")} {figureCount}
        </p>
      </div>
    </div>
  );

  const groupedWorkspace =
    scope === "historical_figure" ? (
      <div className="grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
          <CardHeader className="border-b bg-muted/20 pb-3">
            <CardTitle className="text-base">{t("entity_types.historical_figure")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea orientation="vertical" className="max-h-[720px]">
              <div className="space-y-2 p-3">
                {figureBrowserEntries.map((figure) => {
                  const active = figure.id === contextId;
                  return (
                    <button
                      key={figure.id}
                      type="button"
                      onClick={() => setContextId(figure.id)}
                      className={cn(
                        "flex w-full flex-col items-start gap-1 rounded-2xl border px-3 py-3 text-left transition-colors",
                        active
                          ? "border-primary/40 bg-primary/10 shadow-sm"
                          : "border-border/60 bg-background hover:bg-muted/40"
                      )}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <p className="line-clamp-2 text-sm font-semibold text-foreground">
                          {figure.name}
                        </p>
                        <Badge variant={active ? "default" : "secondary"} className="shrink-0 rounded-full">
                          {figure.mediaCount}
                        </Badge>
                      </div>
                      {figure.eventTitle ? (
                        <p className="line-clamp-1 text-xs text-muted-foreground">{figure.eventTitle}</p>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
          <CardHeader className="border-b bg-muted/20">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="text-xl">{selectedFigure?.name ?? emptyTitle}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {selectedFigure?.eventTitle ?? t("media_library.figure_hint")}
                </p>
              </div>
              {selectedFigure ? (
                <Badge variant="secondary" className="rounded-full px-3 py-1">
                  {t("media_library.item_count", { count: selectedFigureMedia.length })}
                </Badge>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <MediaCardGrid
              t={t}
              locale={locale}
              data={selectedFigureMedia}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
              formatDate={formatDate}
              onDelete={setDeleteTarget}
              onAssign={setAssignTarget}
            />
          </CardContent>
        </Card>
      </div>
    ) : (
      <div className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
          <CardHeader className="border-b bg-muted/20 pb-3">
            <CardTitle className="text-base">{t("media_library.view_grouped")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea orientation="vertical" className="max-h-[720px]">
              <div className="space-y-4 p-3">
                {eventBrowserSections.map((section) => (
                  <section key={section.id} className="space-y-2">
                    <div className="px-1">
                      <p className="text-xs font-semibold tracking-wide text-muted-foreground">
                        {section.name}
                      </p>
                      {section.range ? (
                        <p className="text-[11px] text-muted-foreground/80">{section.range}</p>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      {section.entries.map((entry) => {
                        const active = entry.id === contextId;
                        return (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => setContextId(entry.id)}
                            className={cn(
                              "flex w-full flex-col items-start gap-1 rounded-2xl border px-3 py-3 text-left transition-colors",
                              active
                                ? "border-primary/40 bg-primary/10 shadow-sm"
                                : "border-border/60 bg-background hover:bg-muted/40"
                            )}
                          >
                            <div className="flex w-full items-start justify-between gap-2">
                              <p className="line-clamp-2 text-sm font-semibold text-foreground">
                                {entry.title}
                              </p>
                              <Badge variant={active ? "default" : "secondary"} className="shrink-0 rounded-full">
                                {entry.mediaCount}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">{entry.yearLabel}</p>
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
          <CardHeader className="border-b bg-muted/20">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="text-xl">{selectedEvent?.title ?? emptyTitle}</CardTitle>
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  {selectedEvent ? (
                    <>
                      <Badge variant="outline" className="rounded-full">
                        {formatEventYearLabel(selectedEvent)}
                      </Badge>
                      {selectedEvent.periodName ? <span>{selectedEvent.periodName}</span> : null}
                    </>
                  ) : (
                    <span>{t("media_library.upload_hint")}</span>
                  )}
                </div>
              </div>
              {selectedEvent ? (
                <Badge variant="secondary" className="rounded-full px-3 py-1">
                  {t("media_library.item_count", { count: selectedEventMedia.length })}
                </Badge>
              ) : null}
            </div>
          </CardHeader>
          <CardContent className="p-4">
            <MediaCardGrid
              t={t}
              locale={locale}
              data={selectedEventMedia}
              emptyTitle={emptyTitle}
              emptyDescription={emptyDescription}
              formatDate={formatDate}
              onDelete={setDeleteTarget}
              onAssign={setAssignTarget}
            />
          </CardContent>
        </Card>
      </div>
    );

  return (
    <>
      <AdminListPageShell
        title={t("media_library.page_title")}
        description={t("media_library.page_description")}
        searchPlaceholder={t("media_library.search_placeholder")}
        list={list}
        emptyTitle={t("media_library.empty_title")}
        emptyDescription={t("media_library.empty_description")}
        toolbarExtra={uploadToolbar}
        hidePagination
        loadingColumns={4}
        renderList={({ emptyTitle, emptyDescription }) => (
          <div className="space-y-4">
            {scope === "unassigned" ? (
              <Card className="overflow-hidden border-primary/25 bg-primary/5 shadow-sm">
                <CardHeader className="border-b border-primary/15 bg-primary/5 pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle className="text-base">{t("media_library.assignment_hub.title")}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {t("media_library.assignment_hub.description")}
                      </p>
                    </div>
                    {unassignedCount > 0 ? (
                      <Badge variant="default" className="rounded-full px-3 py-1">
                        {t("media_library.assignment_hub.pending", { count: unassignedCount })}
                      </Badge>
                    ) : null}
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <ol className="grid gap-3 sm:grid-cols-3">
                    <li className="rounded-xl border border-border/70 bg-card p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                        {t("media_library.assignment_hub.step_label", { step: 1 })}
                      </p>
                      <p className="mt-1 text-sm text-foreground">
                        {t("media_library.assignment_hub.step_upload")}
                      </p>
                    </li>
                    <li className="rounded-xl border border-border/70 bg-card p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                        {t("media_library.assignment_hub.step_label", { step: 2 })}
                      </p>
                      <p className="mt-1 text-sm text-foreground">
                        {t("media_library.assignment_hub.step_pick")}
                      </p>
                    </li>
                    <li className="rounded-xl border border-border/70 bg-card p-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                        {t("media_library.assignment_hub.step_label", { step: 3 })}
                      </p>
                      <p className="mt-1 text-sm text-foreground">
                        {t("media_library.assignment_hub.step_assign")}
                      </p>
                    </li>
                  </ol>
                </CardContent>
              </Card>
            ) : null}

            {viewMode === "grouped" && scope !== "unassigned" ? (
              groupedWorkspace
            ) : (
              <Card className="overflow-hidden border-border/70 bg-card shadow-sm">
                <CardHeader className="border-b bg-muted/20">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">
                        {scope === "unassigned"
                          ? t("media_library.unassigned_list_title")
                          : t("media_library.view_all")}
                      </CardTitle>
                      {scope === "unassigned" ? (
                        <p className="text-sm text-muted-foreground">
                          {t("media_library.unassigned_list_description")}
                        </p>
                      ) : null}
                    </div>
                    <Badge variant="secondary" className="rounded-full px-3 py-1">
                      {t("media_library.item_count", { count: flatMedia.length })}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-4">
                  <MediaCardGrid
                    t={t}
                    locale={locale}
                    data={flatMedia}
                    emptyTitle={scope === "unassigned" ? unassignedEmptyTitle : emptyTitle}
                    emptyDescription={
                      scope === "unassigned" ? unassignedEmptyDescription : emptyDescription
                    }
                    formatDate={formatDate}
                    onDelete={setDeleteTarget}
                    onAssign={setAssignTarget}
                    emphasizeAssign={scope === "unassigned"}
                  />
                </CardContent>
              </Card>
            )}
          </div>
        )}
      />

      <DeleteConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        description={
          deleteTarget
            ? t("media_library.delete_description", {
                name: deleteTarget.originalName,
              })
            : undefined
        }
        onConfirm={() => void handleDelete()}
        isDeleting={deleting}
      />

      <LinkExternalMediaDialog
        open={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
        onSuccess={list.refresh}
      />
      <UploadMediaDialog
        open={pendingUploadFile != null}
        onOpenChange={(open) => {
          if (!open) {
            setPendingUploadFile(null);
          }
        }}
        file={pendingUploadFile}
        initialEntityType={
          scope === "historical_event" || scope === "historical_figure" ? scope : undefined
        }
        initialEntityId={contextId !== NONE ? contextId : undefined}
        onUploaded={async () => {
          setPendingUploadFile(null);
          await list.refresh();
        }}
      />
      <AssignMediaDialog
        open={assignTarget != null}
        onOpenChange={(open) => !open && setAssignTarget(null)}
        file={assignTarget}
        initialEntityType={
          scope === "historical_event" || scope === "historical_figure" ? scope : undefined
        }
        initialEntityId={contextId !== NONE ? contextId : undefined}
        onAssigned={async () => {
          setAssignTarget(null);
          await list.refresh();
        }}
      />
    </>
  );
}
