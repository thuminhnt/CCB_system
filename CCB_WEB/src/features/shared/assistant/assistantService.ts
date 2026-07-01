import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type {
  AssistantChatResponse,
  AssistantChatTurn,
} from "@/features/shared/assistant/assistant.types";

export async function sendAssistantMessage(
  message: string,
  options?: {
    history?: AssistantChatTurn[];
    locale?: string;
    pagePath?: string;
  }
) {
  const { data } = await apiClient.post<ApiResponse<AssistantChatResponse>>(
    "/api/assistant/chat",
    {
      message,
      locale: options?.locale,
      pagePath: options?.pagePath,
      history: options?.history ?? [],
    }
  );
  return unwrapApi(data);
}
