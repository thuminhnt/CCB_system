import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import {
  classifyMediaFile,
  groupLibraryMediaByPeriod,
  type LibraryMediaKind,
  type LibraryPeriodGroup,
} from "@/features/user/library/libraryEventGrouping";
import type { MediaFile } from "@/shared/media/media.types";

export type AdminMediaEventGroup = {
  event: HistoricalEvent;
  media: MediaFile[];
};

export type AdminMediaPeriodGroup = {
  periodId: string | null;
  periodName: string;
  yearStart: number;
  yearEnd: number | null;
  events: AdminMediaEventGroup[];
  mediaCount: number;
};

export type AdminMediaKindFilter = LibraryMediaKind;

const MEDIA_KINDS: AdminMediaKindFilter[] = ["images", "videos", "documents"];

export function filterAdminMediaFiles(
  media: MediaFile[],
  search: string,
  entityTypeFilter: string
): MediaFile[] {
  const keyword = search.trim().toLowerCase();

  return media.filter((file) => {
    if (entityTypeFilter !== "all") {
      if (entityTypeFilter === "unassigned" && file.entityType) return false;
      if (entityTypeFilter !== "unassigned" && file.entityType !== entityTypeFilter) {
        return false;
      }
    }

    if (!keyword) return true;

    return (
      file.originalName.toLowerCase().includes(keyword) ||
      file.uploaderName.toLowerCase().includes(keyword)
    );
  });
}

function resolvePeriodYearEnd(
  periodId: string | null,
  periodById: Map<string, HistoricalPeriod>
): number | null {
  if (!periodId) return null;
  return periodById.get(periodId)?.yearEnd ?? null;
}

export function groupAdminMediaByPeriodAndKind(
  media: MediaFile[],
  events: HistoricalEvent[],
  periods: HistoricalPeriod[],
  kind: AdminMediaKindFilter,
  uncategorizedPeriodLabel: string,
  unknownEventTitle: string
): AdminMediaPeriodGroup[] {
  const periodById = new Map(periods.map((period) => [period.id, period]));
  const grouped = groupLibraryMediaByPeriod(
    media,
    events,
    periods,
    uncategorizedPeriodLabel,
    unknownEventTitle
  );

  return grouped
    .map((group) => buildPeriodGroupForKind(group, kind, periodById))
    .filter((group) => group.mediaCount > 0);
}

function buildPeriodGroupForKind(
  group: LibraryPeriodGroup,
  kind: AdminMediaKindFilter,
  periodById: Map<string, HistoricalPeriod>
): AdminMediaPeriodGroup {
  const events = group.events
    .map((entry) => ({
      event: entry.event,
      media: entry.media.filter((file) => classifyMediaFile(file) === kind),
    }))
    .filter((entry) => entry.media.length > 0);

  const mediaCount = events.reduce((sum, entry) => sum + entry.media.length, 0);

  return {
    periodId: group.periodId,
    periodName: group.periodName,
    yearStart: group.yearStart,
    yearEnd: resolvePeriodYearEnd(group.periodId, periodById),
    events,
    mediaCount,
  };
}

export function countAdminMediaByKind(media: MediaFile[]): Record<AdminMediaKindFilter, number> {
  const counts: Record<AdminMediaKindFilter, number> = {
    images: 0,
    videos: 0,
    documents: 0,
  };

  for (const file of media) {
    counts[classifyMediaFile(file)] += 1;
  }

  return counts;
}

export function formatAdminPeriodYearLabel(
  yearStart: number,
  yearEnd: number | null
): string | null {
  if (yearStart === Number.MAX_SAFE_INTEGER) return null;
  if (yearEnd != null && yearEnd !== yearStart) {
    return `${yearStart}–${yearEnd}`;
  }
  return String(yearStart);
}

export { MEDIA_KINDS };
