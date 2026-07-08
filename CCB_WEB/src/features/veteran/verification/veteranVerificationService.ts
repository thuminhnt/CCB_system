import { apiClient } from "@/core/api/apiClient";
import { unwrapApi } from "@/core/api/unwrapApi";
import type { ApiResponse } from "@/core/api/api.types";
import type {
  IdCardExtractResult,
  SubmitVeteranVerificationPayload,
  VeteranVerificationRequest,
  VeteranVerificationStatus,
} from "@/features/veteran/verification/veteranVerification.types";

export async function extractIdCardFromImage(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post<ApiResponse<IdCardExtractResult>>(
    "/api/veteran-verification/extract",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return unwrapApi(data);
}

export async function submitVeteranVerification(payload: SubmitVeteranVerificationPayload) {
  const { data } = await apiClient.post<ApiResponse<VeteranVerificationRequest>>(
    "/api/veteran-verification/submit",
    payload
  );
  return unwrapApi(data);
}

export async function fetchMyVeteranVerificationStatus() {
  const { data } = await apiClient.get<ApiResponse<VeteranVerificationStatus>>(
    "/api/veteran-verification/me"
  );
  return unwrapApi(data);
}
