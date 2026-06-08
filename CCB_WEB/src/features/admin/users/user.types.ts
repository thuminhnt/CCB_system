/** Matches CCB_API DTOs/Users/UserDto (JSON camelCase). */
export type User = {
  id: string;
  fullName: string;
  email?: string | null;
  nationalId?: string | null;
  phone?: string | null;
  mustChangePassword?: boolean;
  verificationStatus?: string;
  avatarUrl?: string | null;
  isActive: boolean;
  preferredLanguage?: string;
  preferredTheme?: string;
  roles: string[];
  createdAt: string;
  updatedAt?: string | null;
};

export type VeteranImportRowResult = {
  rowNumber: number;
  fullName: string;
  nationalId?: string | null;
  username?: string | null;
  generatedPassword?: string | null;
  status: string;
  errorCode?: string | null;
  messageKey?: string | null;
};

export type VeteranImportResult = {
  batchId: string;
  totalRows: number;
  successCount: number;
  failedCount: number;
  skippedCount: number;
  rows: VeteranImportRowResult[];
};

export type UserFormValues = {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  isActive: boolean;
  role: string;
};
