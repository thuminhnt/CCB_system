import { useCallback, useEffect, useRef, useState } from "react";
import type { PaginatedResult } from "@/components/shared/admin-crud";
import { fetchUsers, type UsersQuery } from "@/services/usersService";
import type { User } from "@/types/user";

type ListQuery = {
  search: string;
  page: number;
  pageSize: number;
  statusFilter: string;
};

const defaultQuery: ListQuery = {
  search: "",
  page: 1,
  pageSize: 10,
  statusFilter: "all",
};

function resolveIsActive(statusFilter: string): boolean | undefined {
  if (statusFilter === "active") return true;
  if (statusFilter === "inactive") return false;
  return undefined;
}

export function useUsersList() {
  const [query, setQuery] = useState<ListQuery>(defaultQuery);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<PaginatedResult<User>>({
    data: [],
    total: 0,
    page: 1,
    pageSize: 10,
    totalPages: 0,
  });

  const queryRef = useRef(query);
  queryRef.current = query;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(query.search);
      setQuery((q) => ({ ...q, page: 1 }));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query.search]);

  const load = useCallback(async () => {
    const q = queryRef.current;
    setLoading(true);
    setError(null);
    try {
      const apiQuery: UsersQuery = {
        page: q.page,
        pageSize: q.pageSize,
        search: debouncedSearch.trim() || undefined,
        isActive: resolveIsActive(q.statusFilter),
      };
      const result = await fetchUsers(apiQuery);
      setData({
        data: result.data,
        total: result.total,
        page: result.page,
        pageSize: result.pageSize,
        totalPages: result.totalPages,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setData({
        data: [],
        total: 0,
        page: q.page,
        pageSize: q.pageSize,
        totalPages: 0,
      });
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    void load();
  }, [load, query.page, query.pageSize, query.statusFilter]);

  const setSearch = (search: string) => setQuery((q) => ({ ...q, search }));
  const setPage = (page: number) => setQuery((q) => ({ ...q, page }));
  const setPageSize = (pageSize: number) =>
    setQuery((q) => ({ ...q, pageSize, page: 1 }));
  const setStatusFilter = (statusFilter: string) =>
    setQuery((q) => ({ ...q, statusFilter, page: 1 }));

  return {
    query,
    data,
    loading,
    error,
    setSearch,
    setPage,
    setPageSize,
    setStatusFilter,
    refresh: load,
  };
}
