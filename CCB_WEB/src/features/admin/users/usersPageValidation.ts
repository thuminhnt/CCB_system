import type { CreateUserForm } from "@/features/admin/users/usersPage.constants";
import type { UserFormValues } from "@/features/admin/users/user.types";

type TranslateFn = (key: string) => string;

export function validateCreateUserForm(form: CreateUserForm, t: TranslateFn) {
  const errs: Partial<Record<keyof CreateUserForm, string>> = {};
  if (!form.fullName.trim()) {
    errs.fullName = t("validation.full_name_required");
  }
  if (!form.email.trim()) {
    errs.email = t("validation.required");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errs.email = t("validation.email_invalid");
  }
  if (!form.password) {
    errs.password = t("validation.password_required");
  } else if (form.password.length < 6) {
    errs.password = t("validation.password_min_length");
  }
  if (form.password !== form.confirmPassword) {
    errs.confirmPassword = t("validation.password_confirm_mismatch");
  }
  if (!form.role) {
    errs.role = t("validation.role_required");
  }
  return errs;
}

export function validateEditUserForm(form: UserFormValues, t: TranslateFn) {
  const errs: Partial<Record<keyof UserFormValues, string>> = {};
  if (!form.fullName.trim()) {
    errs.fullName = t("validation.full_name_required");
  }
  if (!form.role) {
    errs.role = t("validation.role_required");
  }
  return errs;
}
