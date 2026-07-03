import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type {
  CommunityAppealComment,
  CreateCommunityAppealCommentPayload,
} from "@/features/public/community/communityAppealComment.types";

export async function fetchCommunityAppealComments(appealId: string) {
  const { data } = await apiClient.get<ApiResponse<CommunityAppealComment[]>>(
    `/api/community-appeals/${appealId}/comments`
  );
  return unwrapApi(data);
}

export async function createCommunityAppealComment(
  appealId: string,
  payload: CreateCommunityAppealCommentPayload
) {
  const { data } = await apiClient.post<ApiResponse<CommunityAppealComment>>(
    `/api/community-appeals/${appealId}/comments`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteCommunityAppealComment(commentId: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/community-appeals/comments/${commentId}`
  );
  return unwrapApi(data);
}
