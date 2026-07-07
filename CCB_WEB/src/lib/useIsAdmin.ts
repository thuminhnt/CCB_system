import { getStoredUser } from "@/lib/authStorage";

export function useIsAdmin(): boolean {
  const user = getStoredUser();
  return Boolean(user?.roles.includes("admin"));
}
