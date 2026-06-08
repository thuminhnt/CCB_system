import { fetchArticles } from "@/features/admin/articles/articlesService";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { fetchMilitaryUnits } from "@/features/admin/units/militaryUnitsService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { fetchServiceHistoryByVeteran } from "@/features/admin/veterans/serviceHistoryService";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import { USER_HOME_IMAGES } from "@/features/user/home/userHomeContent";

type MediaFile = {
  id: string;
  fileType: string;
};

export type UserHomeStat = {
  id: string;
  value: number;
  labelKey: string;
  hintKey: string;
  icon: "users" | "calendar" | "map" | "archive";
  accent: "gold" | "teal" | "bronze";
};

export type UserHomeEventCard = {
  id: string;
  title: string;
  description?: string | null;
  eventType: string;
  location?: string | null;
  eventDate: string;
  currentParticipants: number;
  image: string;
};

export type UserHomeVeteranCard = {
  id: string;
  quote: string;
  name: string;
  unit: string;
  years: string;
  avatarUrl: string;
  elevated: boolean;
};

export type UserHomeTimelineItem = {
  id: string;
  slug: string;
  period: string;
  title: string;
  description: string;
};

async function fetchMediaFiles() {
  const { data } = await apiClient.get<ApiResponse<MediaFile[]>>("/api/media");
  return unwrapApi(data);
}

async function fetchHistoricalTimeline() {
  const { data } = await apiClient.get<ApiResponse<HistoricalEvent[]>>(
    "/api/historical-events/timeline"
  );
  return unwrapApi(data);
}

async function fetchHistoricalPeriods() {
  const { data } = await apiClient.get<ApiResponse<HistoricalPeriod[]>>(
    "/api/historical-periods"
  );
  return unwrapApi(data);
}

function formatYearRange(start: number, end?: number | null) {
  if (end && end !== start) {
    return `${start} — ${end}`;
  }
  return String(start);
}

function pickEventImage(index: number) {
  return USER_HOME_IMAGES.eventFallbacks[
    index % USER_HOME_IMAGES.eventFallbacks.length
  ];
}

function pickVeteranAvatar(index: number, avatarUrl?: string | null) {
  if (avatarUrl) {
    return avatarUrl;
  }
  return USER_HOME_IMAGES.veteranFallbacks[
    index % USER_HOME_IMAGES.veteranFallbacks.length
  ];
}

export async function fetchUserHomeStats(): Promise<UserHomeStat[]> {
  const currentYear = new Date().getFullYear();
  const [veteransPage, eventsPage, units, articlesPage, mediaFiles] =
    await Promise.all([
      fetchVeterans({ page: 1, pageSize: 1, status: "active" }),
      fetchCommunityEvents({ page: 1, pageSize: 100, status: "upcoming" }),
      fetchMilitaryUnits(),
      fetchArticles({ page: 1, pageSize: 1, status: "published" }),
      fetchMediaFiles(),
    ]);

  const eventsThisYear = eventsPage.data.filter((event) => {
    const year = new Date(event.eventDate).getFullYear();
    return year === currentYear;
  }).length;

  const digitizedMaterials = articlesPage.total + mediaFiles.length;

  return [
    {
      id: "veterans",
      value: veteransPage.total,
      labelKey: "user_home.stats.veterans.label",
      hintKey: "user_home.stats.veterans.hint",
      icon: "users",
      accent: "gold",
    },
    {
      id: "activities",
      value: eventsThisYear || eventsPage.total,
      labelKey: "user_home.stats.activities.label",
      hintKey: "user_home.stats.activities.hint",
      icon: "calendar",
      accent: "teal",
    },
    {
      id: "units",
      value: units.length,
      labelKey: "user_home.stats.units.label",
      hintKey: "user_home.stats.units.hint",
      icon: "map",
      accent: "bronze",
    },
    {
      id: "archives",
      value: digitizedMaterials,
      labelKey: "user_home.stats.archives.label",
      hintKey: "user_home.stats.archives.hint",
      icon: "archive",
      accent: "gold",
    },
  ];
}

export async function fetchUserHomeEvents(): Promise<UserHomeEventCard[]> {
  const page = await fetchCommunityEvents({
    page: 1,
    pageSize: 3,
    status: "upcoming",
  });

  return page.data.slice(0, 3).map((event: CommunityEvent, index: number) => ({
    id: event.id,
    title: event.title,
    description: event.description,
    eventType: event.eventType,
    location: event.location ?? event.regionName,
    eventDate: event.eventDate,
    currentParticipants: event.currentParticipants,
    image: pickEventImage(index),
  }));
}

export async function fetchUserHomeVeterans(): Promise<UserHomeVeteranCard[]> {
  const page = await fetchVeterans({ page: 1, pageSize: 3, status: "active" });
  const veterans = page.data.slice(0, 3);

  return Promise.all(
    veterans.map(async (veteran: Veteran, index: number) => {
      let unit = "";
      let years = "";
      let quote = veteran.achievements?.trim() ?? "";

      try {
        const history = await fetchServiceHistoryByVeteran(veteran.id);
        const primary = history[0];
        if (primary) {
          unit =
            [primary.unitName, primary.periodName].filter(Boolean).join(" — ") ||
            "";
          years = formatYearRange(primary.startYear, primary.endYear);
          if (!quote) {
            quote = primary.note?.trim() ?? "";
          }
        }
      } catch {
        /* service history optional */
      }

      return {
        id: veteran.id,
        quote,
        name: veteran.fullName,
        unit,
        years,
        avatarUrl: pickVeteranAvatar(index, veteran.avatarUrl),
        elevated: index === 1,
      };
    })
  );
}

export async function fetchUserHomeTimeline(): Promise<UserHomeTimelineItem[]> {
  const [events, periods] = await Promise.all([
    fetchHistoricalTimeline(),
    fetchHistoricalPeriods(),
  ]);

  const periodById = new Map(periods.map((period) => [period.id, period]));

  return events
    .filter((event) => event.status === "published")
    .sort((a, b) => a.yearStart - b.yearStart)
    .slice(0, 4)
    .map((event) => {
      const period = event.periodId ? periodById.get(event.periodId) : null;
      const periodLabel = period
        ? period.yearStart === period.yearEnd
          ? String(period.yearStart)
          : `${period.yearStart}–${period.yearEnd}`
        : formatYearRange(event.yearStart, event.yearEnd);

      return {
        id: event.id,
        slug: event.slug,
        period: periodLabel,
        title: event.title,
        description: event.overview ?? event.historicalContext ?? "",
      };
    });
}
