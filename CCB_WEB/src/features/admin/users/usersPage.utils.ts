import type { User } from "@/features/admin/users/user.types";

type TranslateFn = (key: string) => string;

export function roleLabel(t: TranslateFn, roleName: string) {
  const key = `roles.${roleName.toLowerCase()}`;
  const label = t(key);
  return label === key ? roleName : label;
}

export function userHasVeteranRole(user: User) {
  return user.roles.some((role) => role.toLowerCase() === "veteran");
}
