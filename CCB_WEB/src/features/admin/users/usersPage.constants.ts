import type { UserFormValues } from "@/features/admin/users/user.types";

export type CreateUserForm = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
};

export const emptyCreateForm: CreateUserForm = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "user",
};

export const emptyEditForm: UserFormValues = {
  fullName: "",
  email: "",
  isActive: true,
  role: "user",
  avatarUrl: null,
};
