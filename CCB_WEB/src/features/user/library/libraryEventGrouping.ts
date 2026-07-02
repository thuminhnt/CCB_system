import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import type { MediaFile } from "@/shared/media/media.types";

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

function resolvePeriodMeta(
  periodId: string | null,
  periodById: Map<string, HistoricalPeriod>,
  uncategorizedLabel: string
): { name: string; yearStart: number } {
  if (!periodId) {
    return { name: uncategorizedLabel, yearStart: Number.MAX_SAFE_INTEGER };
  }
  const period = periodById.get(periodId);
  return {
    name: period?.name ?? uncategorizedLabel,
    yearStart: period?.yearStart ?? Number.MAX_SAFE_INTEGER,
  };
}

export function groupLibraryMediaByPeriod(
  media: MediaFile[],
  events: HistoricalEvent[],
  periods: HistoricalPeriod[],
  uncategorizedPeriodLabel: string,
  unknownEventTitle: string
): LibraryPeriodGroup[] {
  const eventById = new Map(events.map((event) => [event.id, event]));
  const periodById = new Map(periods.map((period) => [period.id, period]));
  const mediaByEventId = new Map<string, MediaFile[]>();
  const unlinked: MediaFile[] = [];

  for (const file of media) {
    if (file.entityType === HISTORICAL_EVENT_ENTITY && file.entityId) {
      const bucket = mediaByEventId.get(file.entityId) ?? [];
      bucket.push(file);
      mediaByEventId.set(file.entityId, bucket);
    } else {
      unlinked.push(file);
    }
  }

  const periodBuckets = new Map<string | null, LibraryPeriodGroup>();

  for (const [eventId, files] of mediaByEventId) {
    const knownEvent = eventById.get(eventId);
    const periodId = knownEvent?.periodId ?? null;
    const periodMeta = resolvePeriodMeta(
      periodId,
      periodById,
      uncategorizedPeriodLabel
    );

    if (!periodBuckets.has(periodId)) {
      periodBuckets.set(periodId, {
        periodId,
        periodName: knownEvent?.periodName ?? periodMeta.name,
        yearStart: periodMeta.yearStart,
        events: [],
      });
    }

    const fallbackEvent: HistoricalEvent = {
      id: eventId,
      title: unknownEventTitle,
      slug: eventId,
      yearStart: 0,
      status: "published",
      viewCount: 0,
      tags: [],
      createdAt: "",
      periodId,
      periodName: periodMeta.name,
    };

    periodBuckets.get(periodId)!.events.push({
      event: knownEvent ?? fallbackEvent,
      media: files,
    });
  }

  if (unlinked.length > 0) {
    periodBuckets.set(null, {
      periodId: null,
      periodName: uncategorizedPeriodLabel,
      yearStart: Number.MAX_SAFE_INTEGER,
      events: [
        {
          event: {
            id: "__unlinked__",
            title: uncategorizedPeriodLabel,
            slug: "unlinked",
            yearStart: 0,
            status: "published",
            viewCount: 0,
            tags: [],
            createdAt: "",
          },
          media: unlinked,
        },
      ],
    });
  }

  return [...periodBuckets.values()]
    .map((group) => ({
      ...group,
      events: [...group.events].sort(
        (a, b) =>
          a.event.yearStart - b.event.yearStart ||
          a.event.title.localeCompare(b.event.title, "vi")
      ),
    }))
    .sort((a, b) => a.yearStart - b.yearStart || a.periodName.localeCompare(b.periodName, "vi"));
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
  if (event.yearEnd != null && event.yearEnd !== event.yearStart) {
    return `${event.yearStart}–${event.yearEnd}`;
  }
  return String(event.yearStart);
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
      if (entry.event.id === "__unlinked__" || entry.media.length === 0) continue;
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
