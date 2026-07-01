import { fetchArticles } from "@/features/admin/articles/articlesService";
import { fetchCommunityEvents } from "@/features/admin/community-events/communityEventsService";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import { fetchMilitaryUnits } from "@/features/admin/units/militaryUnitsService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { fetchServiceHistoryByVeteran } from "@/features/admin/veterans/serviceHistoryService";
import type { ServiceHistory } from "@/features/admin/veterans/serviceHistory.types";
import {
  mapVeteranServiceLines,
  type VeteranServiceLine,
} from "@/shared/veteran/mapVeteranServiceLines";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import { USER_HOME_IMAGES } from "@/features/user/home/userHomeContent";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { pickEntityImageFiles } from "@/shared/media/EntityMediaGallery";
import { fetchMediaFiles } from "@/shared/media/mediaService";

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
  maxParticipants?: number | null;
  registrationAudience: string;
  creatorName?: string | null;
  image: string;
};

export type UserHomeServiceLine = VeteranServiceLine;

export type UserHomeVeteranCard = {
  id: string;
  quote: string;
  name: string;
  serviceLines: UserHomeServiceLine[];
  avatarUrl: string;
  elevated: boolean;
};

function pickEventImage(index: number) {
  return USER_HOME_IMAGES.eventFallbacks[
    index % USER_HOME_IMAGES.eventFallbacks.length
  ];
}

async function resolveEventCardImage(eventId: string, fallbackIndex: number): Promise<string> {
  try {
    const files = await fetchMediaFiles({
      entityType: "community_event",
      entityId: eventId,
    });
    const cover = pickEntityImageFiles(files)[0];
    const src = cover ? resolveMediaUrl(cover.fileUrl) : null;
    if (src) return src;
  } catch {
    /* media optional */
  }
  return pickEventImage(fallbackIndex);
}

function pickQuoteFromHistory(
  achievements: string | null | undefined,
  history: ServiceHistory[]
): string {
  const fromAchievements = achievements?.trim();
  if (fromAchievements) return fromAchievements;

  for (const row of history) {
    const note = row.note?.trim();
    if (note) return note;
  }
  return "";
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

  const events = page.data.slice(0, 3);
  return Promise.all(
    events.map(async (event: CommunityEvent, index: number) => ({
      id: event.id,
      title: event.title,
      description: event.description,
      eventType: event.eventType,
      location: event.location ?? event.regionName,
      eventDate: event.eventDate,
      currentParticipants: event.currentParticipants,
      maxParticipants: event.maxParticipants,
      registrationAudience: event.registrationAudience ?? "veteran_only",
      creatorName: event.creatorName,
      image: await resolveEventCardImage(event.id, index),
    }))
  );
}

export async function fetchUserHomeVeterans(): Promise<UserHomeVeteranCard[]> {
  const page = await fetchVeterans({ page: 1, pageSize: 3, status: "active" });
  const veterans = page.data.slice(0, 3);

  return Promise.all(
    veterans.map(async (veteran: Veteran, index: number) => {
      let serviceLines: UserHomeServiceLine[] = [];
      let quote = "";

      try {
        const history = await fetchServiceHistoryByVeteran(veteran.id);
        serviceLines = mapVeteranServiceLines(history);
        quote = pickQuoteFromHistory(veteran.achievements, history);
      } catch {
        quote = veteran.achievements?.trim() ?? "";
      }

      return {
        id: veteran.id,
        quote,
        name: veteran.fullName,
        serviceLines,
        avatarUrl: pickVeteranAvatar(index, veteran.avatarUrl),
        elevated: index === 1,
      };
    })
  );
}

