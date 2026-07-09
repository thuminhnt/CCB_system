export type ProfileUser = {
  id: string;
  fullName: string;
  email: string;
  nationalId?: string | null;
  phone?: string | null;
  mustChangePassword?: boolean;
  avatarUrl: string | null;
  verificationStatus?: string;
  isActive: boolean;
  preferredLanguage: string;
  preferredTheme: string;
  roles: string[];
  createdAt: string;
  updatedAt?: string | null;
};

export type UpdateProfilePayload = {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  phone?: string | null;
  preferredLanguage?: string;
  preferredTheme?: string;
};
