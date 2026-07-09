import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import type { MediaFile } from "@/shared/media/media.types";
import {
  buildPortalTimelinePhases,
  formatPortalEventYearLabel,
} from "@/features/user/_shared/timeline/portalTimeline";

export type LibraryEventGroup = {
  event: HistoricalEvent;
  media: MediaFile[];
};

export type LibraryPeriodGroup = {
  periodId: string | null;
  periodName: string;
  yearStart: number;
  events: LibraryEventGroup[];
};

export type LibraryVisualFilters = {
  keyword: string;
  periodId: string | null;
  eventId: string | null;
};

export type LibraryMediaKind = "images" | "videos" | "documents";

export type LibraryEventMedia = {
  images: MediaFile[];
  videos: MediaFile[];
  documents: MediaFile[];
};

const HISTORICAL_EVENT_ENTITY = "historical_event";

export function classifyMediaFile(file: MediaFile): LibraryMediaKind {
  const type = file.fileType.toLowerCase();
  if (type.includes("image")) return "images";
  if (type.includes("video")) return "videos";
  return "documents";
}

export function splitEventMedia(media: MediaFile[]): LibraryEventMedia {
  const result: LibraryEventMedia = { images: [], videos: [], documents: [] };
  for (const file of media) {
    result[classifyMediaFile(file)].push(file);
  }
  return result;
}

export function groupLibraryMediaByPeriod(
  media: MediaFile[],
  events: HistoricalEvent[],
  periods: HistoricalPeriod[],
  uncategorizedPeriodLabel: string
): LibraryPeriodGroup[] {
  const mediaByEventId = new Map<string, MediaFile[]>();

  for (const file of media) {
    if (file.entityType === HISTORICAL_EVENT_ENTITY && file.entityId) {
      const bucket = mediaByEventId.get(file.entityId) ?? [];
      bucket.push(file);
      mediaByEventId.set(file.entityId, bucket);
    }
  }

  return buildPortalTimelinePhases(events, periods, uncategorizedPeriodLabel).map((phase) => ({
    periodId: phase.periodId,
    periodName: phase.periodName,
    yearStart: phase.yearStart,
    events: phase.items.map((item) => ({
      event: item.event,
      media: mediaByEventId.get(item.event.id) ?? [],
    })),
  }));
}

function matchesKeyword(
  keyword: string,
  periodName: string,
  eventTitle: string,
  fileName: string
): boolean {
  const normalized = keyword.trim().toLowerCase();
  if (!normalized) return true;
  return (
    periodName.toLowerCase().includes(normalized) ||
    eventTitle.toLowerCase().includes(normalized) ||
    fileName.toLowerCase().includes(normalized)
  );
}

export function filterLibraryGroups(
  groups: LibraryPeriodGroup[],
  filters: LibraryVisualFilters
): LibraryPeriodGroup[] {
  const keyword = filters.keyword.trim();

  return groups
    .filter((group) => !filters.periodId || group.periodId === filters.periodId)
    .map((group) => ({
      ...group,
      events: group.events
        .filter((entry) => !filters.eventId || entry.event.id === filters.eventId)
        .map((entry) => {
          if (!keyword) return entry;
          const periodMatches = group.periodName.toLowerCase().includes(keyword.toLowerCase());
          const eventMatches = entry.event.title.toLowerCase().includes(keyword.toLowerCase());
          if (periodMatches || eventMatches) return entry;
          return {
            ...entry,
            media: entry.media.filter((file) =>
              matchesKeyword(keyword, group.periodName, entry.event.title, file.originalName)
            ),
          };
        })
        .filter((entry) => entry.media.length > 0),
    }))
    .filter((group) => group.events.length > 0);
}

export function collectLibraryEventOptions(groups: LibraryPeriodGroup[]) {
  const seen = new Set<string>();
  const options: HistoricalEvent[] = [];

  for (const group of groups) {
    for (const entry of group.events) {
      if (entry.event.id === "__unlinked__" || seen.has(entry.event.id)) continue;
      seen.add(entry.event.id);
      options.push(entry.event);
    }
  }

  return options.sort(
    (a, b) =>
      a.yearStart - b.yearStart || a.title.localeCompare(b.title, "vi")
  );
}

export function collectLibraryPeriodOptions(
  groups: LibraryPeriodGroup[],
  periods: HistoricalPeriod[]
) {
  const periodById = new Map(periods.map((period) => [period.id, period]));
  const seen = new Set<string | null>();

  return groups
    .filter((group) => group.periodId != null)
    .map((group) => {
      const period = group.periodId ? periodById.get(group.periodId) : undefined;
      return {
        id: group.periodId as string,
        name: group.periodName,
        yearStart: period?.yearStart ?? group.yearStart,
      };
    })
    .filter((option) => {
      if (seen.has(option.id)) return false;
      seen.add(option.id);
      return true;
    })
    .sort((a, b) => a.yearStart - b.yearStart || a.name.localeCompare(b.name, "vi"));
}

export function formatEventYearLabel(event: HistoricalEvent): string {
  return formatPortalEventYearLabel(event);
}

export type LibraryTimelineItem = {
  event: HistoricalEvent;
  media: MediaFile[];
  split: LibraryEventMedia;
  periodId: string | null;
  periodName: string;
  phaseIndex: number;
  yearLabel: string;
  mediaCount: number;
};

export function buildLibraryTimelineItems(
  groups: LibraryPeriodGroup[]
): LibraryTimelineItem[] {
  const items: LibraryTimelineItem[] = [];
  let phaseIndex = 0;
  let lastPeriodId: string | null | undefined;

  for (const group of groups) {
    if (group.periodId !== lastPeriodId) {
      phaseIndex += 1;
      lastPeriodId = group.periodId;
    }
    for (const entry of group.events) {
      if (entry.event.id === "__unlinked__") continue;
      items.push({
        event: entry.event,
        media: entry.media,
        split: splitEventMedia(entry.media),
        periodId: group.periodId,
        periodName: group.periodName,
        phaseIndex,
        yearLabel: formatEventYearLabel(entry.event),
        mediaCount: entry.media.length,
      });
    }
  }

  return items;
}

export type LibraryTimelinePhase = {
  phaseIndex: number;
  periodId: string | null;
  periodName: string;
  items: LibraryTimelineItem[];
};

export function groupLibraryTimelinePhases(
  items: LibraryTimelineItem[]
): LibraryTimelinePhase[] {
  const phases: LibraryTimelinePhase[] = [];
  for (const item of items) {
    const last = phases[phases.length - 1];
    if (!last || last.periodId !== item.periodId) {
      phases.push({
        phaseIndex: item.phaseIndex,
        periodId: item.periodId,
        periodName: item.periodName,
        items: [item],
      });
    } else {
      last.items.push(item);
    }
  }
  return phases;
}
