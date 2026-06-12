export type ProfileUser = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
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
  preferredLanguage?: string;
  preferredTheme?: string;
};
