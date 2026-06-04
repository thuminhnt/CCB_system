import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type { Notification } from "@/features/admin/notifications/notification.types";

export async function fetchNotifications() {
  const { data } = await apiClient.get<ApiResponse<Notification[]>>(
    "/api/notifications"
  );
  return unwrapApi(data);
}

export async function markNotificationRead(id: string) {
  const { data } = await apiClient.put<ApiResponse<boolean>>(
    `/api/notifications/${id}/read`
  );
  return unwrapApi(data);
}
