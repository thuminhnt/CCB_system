import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import { fetchUsers } from "@/features/admin/users/usersService";
import { fetchEventRegistrations } from "@/features/admin/event-registrations/eventRegistrationsService";

export type SendAnnouncementPayload = {
  userId: string;
  type: string;
  title: string;
  content?: string | null;
};

export async function sendAnnouncement(payload: SendAnnouncementPayload) {
  const { data } = await apiClient.post<ApiResponse<boolean>>(
    "/api/notifications",
    payload
  );
  return unwrapApi(data);
}

export async function fetchAllUserIds(role?: string): Promise<string[]> {
  const ids: string[] = [];
  const pageSize = 100;
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const result = await fetchUsers({
      page,
      pageSize,
      role: role && role !== "all" ? role : undefined,
    });
    ids.push(...result.data.map((user) => user.id));
    totalPages = Math.ceil(result.total / pageSize) || 1;
    page += 1;
  }

  return ids;
}

export async function fetchEventRegistrantUserIds(eventId: string): Promise<string[]> {
  const registrations = await fetchEventRegistrations(eventId);
  return registrations
    .filter((row) => row.status !== "cancelled")
    .map((row) => row.userId);
}

export async function broadcastAnnouncements(
  userIds: string[],
  payload: Omit<SendAnnouncementPayload, "userId">,
  onProgress?: (sent: number, total: number) => void
) {
  let sent = 0;
  for (const userId of userIds) {
    await sendAnnouncement({ ...payload, userId });
    sent += 1;
    onProgress?.(sent, userIds.length);
  }
  return sent;
}
