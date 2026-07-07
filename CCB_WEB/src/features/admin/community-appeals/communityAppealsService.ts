import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type { CommunityAppeal } from "@/features/admin/community-appeals/communityAppeal.types";

export type CommunityAppealsQuery = {
  page: number;
  pageSize: number;
  search?: string;
  appealType?: string;
  status?: string;
};

export type CommunityAppealPayload = {
  title: string;
  content?: string | null;
  excerpt?: string | null;
  imageUrl?: string | null;
  appealType: string;
  organizationName?: string | null;
  bankName?: string | null;
  bankAccount?: string | null;
  bankImageUrl?: string | null;
  transferNote?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  deadline?: string | null;
  status?: string;
};

export async function fetchCommunityAppeals(params: CommunityAppealsQuery) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<CommunityAppeal>>>(
    "/api/community-appeals",
    {
      params: {
        page: params.page,
        pageSize: params.pageSize,
        search: params.search || undefined,
        appealType: params.appealType || undefined,
        status: params.status || undefined,
      },
    }
  );
  return unwrapApi(data);
}

export async function fetchCommunityAppealBySlug(slug: string) {
  const { data } = await apiClient.get<ApiResponse<CommunityAppeal>>(
    `/api/community-appeals/slug/${encodeURIComponent(slug)}`
  );
  return unwrapApi(data);
}

export async function recordCommunityAppealView(slug: string) {
  const { data } = await apiClient.post<ApiResponse<number>>(
    `/api/community-appeals/slug/${encodeURIComponent(slug)}/view`
  );
  return unwrapApi(data);
}

export async function createCommunityAppeal(payload: CommunityAppealPayload) {
  const { data } = await apiClient.post<ApiResponse<CommunityAppeal>>(
    "/api/community-appeals",
    payload
  );
  return unwrapApi(data);
}

export async function updateCommunityAppeal(id: string, payload: CommunityAppealPayload) {
  const { data } = await apiClient.put<ApiResponse<CommunityAppeal>>(
    `/api/community-appeals/${id}`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteCommunityAppeal(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/community-appeals/${id}`
  );
  return unwrapApi(data);
}

export async function publishCommunityAppeal(id: string) {
  const { data } = await apiClient.put<ApiResponse<boolean>>(
    `/api/community-appeals/${id}/publish`
  );
  return unwrapApi(data);
}
