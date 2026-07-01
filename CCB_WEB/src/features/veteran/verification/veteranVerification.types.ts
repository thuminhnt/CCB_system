export type IdCardExtractResult = {
  fullName?: string | null;
  birthYear?: number | null;
  hometown?: string | null;
  nationalId?: string | null;
  gender?: string | null;
  nationality?: string | null;
  confidence: "high" | "low" | string;
};

export type VeteranVerificationRequest = {
  id: string;
  userId: string;
  veteranId: string;
  userFullName: string;
  userEmail?: string | null;
  imageUrl: string;
  nationalId?: string | null;
  extractedFullName: string;
  extractedBirthYear?: number | null;
  extractedHometown?: string | null;
  status: "pending" | "approved" | "rejected" | string;
  rejectReason?: string | null;
  submittedAt: string;
  reviewedAt?: string | null;
};

export type VeteranVerificationStatus = {
  verificationStatus: string;
  latestRequest?: VeteranVerificationRequest | null;
};

export type SubmitVeteranVerificationPayload = {
  imageUrl: string;
  fullName: string;
  birthYear?: number | null;
  hometown?: string | null;
  nationalId?: string | null;
  aiRawJson?: string | null;
};
