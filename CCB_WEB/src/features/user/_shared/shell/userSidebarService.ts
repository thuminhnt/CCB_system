import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import type { Tag } from "@/features/admin/tags/tag.types";
import type {
  UserSidebarFeaturedEvent,
  UserSidebarPeriodChip,
  UserSidebarTagChip,
} from "@/features/user/_shared/shell/userSidebar.types";

function formatPeriodChipLabel(period: HistoricalPeriod): string {
  const name = period.name.trim();
  if (name) return name;

  const start = period.yearStart;
  const end = period.yearEnd;
  if (end >= 2020 || /hiện đại|modern/i.test(name)) {
    return `Sau ${start}`;
  }
  if (start === end) {
    return String(start);
  }
  return `${start}–${end}`;
}

export function mapPeriodsToChips(periods: HistoricalPeriod[]): UserSidebarPeriodChip[] {
  const sorted = [...periods].sort((a, b) => a.yearStart - b.yearStart);
  return [
    { id: null, label: "all" },
    ...sorted.map((period) => ({
      id: period.id,
      label: formatPeriodChipLabel(period),
    })),
  ];
}

export function mapTagsToChips(tags: Tag[]): UserSidebarTagChip[] {
  return [
    { id: null, label: "all" },
    ...tags.map((tag) => ({ id: tag.id, label: tag.name })),
  ];
}

export async function fetchUserSidebarPeriods() {
  const { data } = await apiClient.get<ApiResponse<HistoricalPeriod[]>>(
    "/api/historical-periods"
  );
  return unwrapApi(data);
}

export async function fetchUserSidebarTopicTags() {
  const { data } = await apiClient.get<ApiResponse<Tag[]>>("/api/tags", {
    params: { type: "topic" },
  });
  return unwrapApi(data);
}

export async function fetchUserSidebarFeaturedEvents(): Promise<UserSidebarFeaturedEvent[]> {
  const { data } = await apiClient.get<ApiResponse<HistoricalEvent[]>>(
    "/api/historical-events/timeline"
  );
  const events = unwrapApi(data);
  return events
    .filter((event) => event.status === "published")
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 4)
    .map((event) => ({
      id: event.id,
      title: event.title,
      year: event.yearEnd ?? event.yearStart,
      slug: event.slug,
    }));
}
