import { useCallback, useEffect, useMemo, useState } from "react";
import type { CrudQuery, PaginatedResult } from "@/components/shared/admin-crud";

type UseAdminListOptions<T> = {
  items: T[];
  searchKeys: (keyof T)[];
  filterFn?: (item: T, statusFilter: string) => boolean;
  initialPageSize?: number;
  simulateDelayMs?: number;
};

export function useAdminList<T extends { id: string }>({
  items,
  searchKeys,
  filterFn,
  initialPageSize = 10,
  simulateDelayMs = 400,
}: UseAdminListOptions<T>) {
  const [query, setQuery] = useState<CrudQuery>({
    search: "",
    page: 1,
    pageSize: initialPageSize,
    statusFilter: "all",
  });
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PaginatedResult<T>>({
    data: [],
    total: 0,
    page: 1,
    pageSize: initialPageSize,
    totalPages: 0,
  });

  const fetchPage = useCallback(async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, simulateDelayMs));

    let filtered = [...items];

    if (query.search.trim()) {
      const q = query.search.toLowerCase();
      filtered = filtered.filter((item) =>
        searchKeys.some((key) => {
          const val = item[key];
          return String(val ?? "").toLowerCase().includes(q);
        })
      );
    }

    if (filterFn && query.statusFilter && query.statusFilter !== "all") {
      filtered = filtered.filter((item) =>
        filterFn(item, query.statusFilter!)
      );
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
    const page = Math.min(query.page, totalPages);
    const start = (page - 1) * query.pageSize;

    setData({
      data: filtered.slice(start, start + query.pageSize),
      total,
      page,
      pageSize: query.pageSize,
      totalPages,
    });
    setLoading(false);
  // searchKeys compared by content so callers can pass inline arrays safely
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, query, filterFn, simulateDelayMs, searchKeys.join("|")]);

  useEffect(() => {
    void fetchPage();
  }, [fetchPage]);

  const setSearch = (search: string) =>
    setQuery((q) => ({ ...q, search, page: 1 }));

  const setPage = (page: number) => setQuery((q) => ({ ...q, page }));

  const setPageSize = (pageSize: number) =>
    setQuery((q) => ({ ...q, pageSize, page: 1 }));

  const setStatusFilter = (statusFilter: string) =>
    setQuery((q) => ({ ...q, statusFilter, page: 1 }));

  const refresh = () => void fetchPage();

  return useMemo(
    () => ({
      query,
      data,
      loading,
      setSearch,
      setPage,
      setPageSize,
      setStatusFilter,
      refresh,
    }),
    [query, data, loading, refresh]
  );
}
