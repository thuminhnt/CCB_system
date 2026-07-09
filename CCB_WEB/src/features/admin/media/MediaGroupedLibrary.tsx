import { useMemo, useState } from "react";
import { FileTextIcon, FilmIcon, ImageIcon } from "lucide-react";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import {
  countAdminMediaByKind,
  formatAdminPeriodYearLabel,
  groupAdminMediaByPeriodAndKind,
  MEDIA_KINDS,
  type AdminMediaKindFilter,
} from "@/features/admin/media/adminMediaGrouping";
import { formatEventYearLabel } from "@/features/user/library/libraryEventGrouping";
import { MediaCardGrid } from "@/features/admin/media/MediaCardGrid";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import type { MediaFile } from "@/shared/media/media.types";
import { Badge } from "@/ui/badge";
import { cn } from "@/lib/utils";

type MediaGroupedLibraryProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  locale: string;
  media: MediaFile[];
  events: HistoricalEvent[];
  periods: HistoricalPeriod[];
  emptyTitle: string;
  emptyDescription: string;
  formatDate: (iso: string) => string;
  onDelete: (file: MediaFile) => void;
  onAssign?: (file: MediaFile) => void;
};

const KIND_ICONS = {
  images: ImageIcon,
  videos: FilmIcon,
  documents: FileTextIcon,
} as const;

export function MediaGroupedLibrary({
  t,
  locale,
  media,
  events,
  periods,
  emptyTitle,
  emptyDescription,
  formatDate,
  onDelete,
  onAssign,
}: MediaGroupedLibraryProps) {
  const [activeKind, setActiveKind] = useState<AdminMediaKindFilter>("images");
  const counts = useMemo(() => countAdminMediaByKind(media), [media]);

  const periodGroups = useMemo(
    () =>
      groupAdminMediaByPeriodAndKind(
        media,
        events,
        periods,
        activeKind,
        t("media_library.uncategorized_period"),
        t("media_library.unknown_event")
      ),
    [media, events, periods, activeKind, t]
  );

  if (media.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  const visibleCount = counts[activeKind];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t("media_library.media_type_tabs_label")}
        >
          {MEDIA_KINDS.map((kind) => {
            const Icon = KIND_ICONS[kind];
            const active = activeKind === kind;
            return (
              <button
                key={kind}
                type="button"
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
                aria-pressed={active}
                onClick={() => setActiveKind(kind)}
              >
                <Icon className="size-3.5" strokeWidth={1.75} />
                <span>{t(`media_library.media_type.${kind}`)}</span>
                <Badge
                  variant={active ? "secondary" : "outline"}
                  className={cn(
                    "h-5 min-w-5 justify-center px-1.5 text-[0.6875rem]",
                    active && "border-primary-foreground/20 bg-primary-foreground/15 text-primary-foreground"
                  )}
                >
                  {counts[kind]}
                </Badge>
              </button>
            );
          })}
        </div>

        <p className="text-sm text-muted-foreground">
          {t("media_library.showing_media", { count: visibleCount })}
        </p>
      </div>

      {visibleCount === 0 ? (
        <EmptyState
          title={t("media_library.empty_type_title", {
            type: t(`media_library.media_type.${activeKind}`),
          })}
          description={t("media_library.empty_type_description")}
        />
      ) : (
        <div className="flex flex-col gap-8">
          {periodGroups.map((group) => {
            const periodYears = formatAdminPeriodYearLabel(
              group.yearStart,
              group.yearEnd
            );

            return (
              <section
                key={group.periodId ?? "__uncategorized__"}
                className="overflow-hidden rounded-xl border bg-card shadow-sm"
              >
                <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-muted/30 px-4 py-3">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-foreground">
                      {group.periodName}
                    </h3>
                    {periodYears ? (
                      <p className="text-xs text-muted-foreground">
                        {t("media_library.period_year_range", {
                          range: periodYears,
                        })}
                      </p>
                    ) : null}
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {t("media_library.item_count", { count: group.mediaCount })}
                  </Badge>
                </header>

                <div className="flex flex-col gap-6 p-4">
                  {group.events.map((entry) => (
                    <div key={entry.event.id} className="flex flex-col gap-3">
                      {entry.event.id !== "__unlinked__" ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold text-foreground">
                            {entry.event.title}
                          </h4>
                          <Badge variant="outline" className="text-[0.6875rem]">
                            {formatEventYearLabel(entry.event)}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {t("media_library.item_count", {
                              count: entry.media.length,
                            })}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-0.5">
                          <h4 className="text-sm font-semibold text-foreground">
                            {t("media_library.unlinked_group_title")}
                          </h4>
                          <p className="text-xs text-muted-foreground">
                            {t("media_library.unlinked_group_hint")}
                          </p>
                        </div>
                      )}

                      <MediaCardGrid
                        t={t}
                        locale={locale}
                        data={entry.media}
                        emptyTitle={emptyTitle}
                        emptyDescription={emptyDescription}
                        formatDate={formatDate}
                        onDelete={onDelete}
                        onAssign={onAssign}
                      />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
