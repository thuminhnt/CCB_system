import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse, PaginatedResponse } from "@/core/api/api.types";
import type {
  CommunityPost,
  CommunityPostComment,
  CreateCommunityPostCommentPayload,
  CreateCommunityPostPayload,
} from "@/features/public/news/communityPost.types";

export async function fetchCommunityPosts(params?: { page?: number; pageSize?: number }) {
  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<CommunityPost>>>(
    "/api/community-posts",
    {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 20,
      },
    }
  );
  return unwrapApi(data);
}

export async function createCommunityPost(payload: CreateCommunityPostPayload) {
  const { data } = await apiClient.post<ApiResponse<CommunityPost>>(
    "/api/community-posts",
    payload
  );
  return unwrapApi(data);
}

export async function deleteCommunityPost(id: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/community-posts/${id}`
  );
  return unwrapApi(data);
}

export async function toggleCommunityPostLike(id: string) {
  const { data } = await apiClient.post<ApiResponse<boolean>>(
    `/api/community-posts/${id}/like`
  );
  return unwrapApi(data);
}

export async function fetchCommunityPostComments(postId: string) {
  const { data } = await apiClient.get<ApiResponse<CommunityPostComment[]>>(
    `/api/community-posts/${postId}/comments`
  );
  return unwrapApi(data);
}

export async function createCommunityPostComment(
  postId: string,
  payload: CreateCommunityPostCommentPayload
) {
  const { data } = await apiClient.post<ApiResponse<CommunityPostComment>>(
    `/api/community-posts/${postId}/comments`,
    payload
  );
  return unwrapApi(data);
}

export async function deleteCommunityPostComment(commentId: string) {
  const { data } = await apiClient.delete<ApiResponse<boolean>>(
    `/api/community-posts/comments/${commentId}`
  );
  return unwrapApi(data);
}
