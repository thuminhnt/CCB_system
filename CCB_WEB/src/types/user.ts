/** Matches CCB_API DTOs/Users/UserDto (JSON camelCase). */
export type User = {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  isActive: boolean;
  preferredLanguage?: string;
  preferredTheme?: string;
  roles: string[];
  createdAt: string;
  updatedAt?: string | null;
};

export type UserFormValues = {
  fullName: string;
  email: string;
  avatarUrl?: string | null;
  isActive: boolean;
  role: string;
};
