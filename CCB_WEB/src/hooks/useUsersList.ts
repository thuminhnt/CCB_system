import type { PaginatedResult } from "@/components/shared/admin-crud";
import {
  useApiAdminList,
  type AdminListQuery,
} from "@/hooks/useAdminList";
import { fetchUsers, type UsersQuery } from "@/services/usersService";
import type { User } from "@/types/user";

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
