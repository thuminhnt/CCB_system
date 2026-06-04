import type { PaginatedResult } from "@/features/admin/_shared/crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/features/admin/_shared/crud/useAdminList";
import { fetchUsers, type UsersQuery } from "@/features/admin/users/usersService";
import type { User } from "@/features/admin/users/user.types";

function resolveIsActive(statusFilter: string): boolean | undefined {
  if (statusFilter === "active") return true;
  if (statusFilter === "inactive") return false;
  return undefined;
}

async function fetchUsersPage(
  query: AdminListQuery,
  debouncedSearch: string
): Promise<PaginatedResult<User>> {
  const apiQuery: UsersQuery = {
    page: query.page,
    pageSize: query.pageSize,
    search: debouncedSearch.trim() || undefined,
    isActive: resolveIsActive(query.statusFilter),
    role: query.roleFilter === "all" ? undefined : query.roleFilter,
  };
  return fetchUsers(apiQuery);
}

export function useUsersList() {
  return useApiAdminList<User>({
    fetchPage: fetchUsersPage,
    loadFailedKey: "users.load_failed",
  });
}
