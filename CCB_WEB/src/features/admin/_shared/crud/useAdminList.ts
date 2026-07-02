import { useCallback, useEffect, useRef, useState } from "react";
import type { PaginatedResult } from "@/features/admin/_shared/crud";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export type AdminListQuery = {
  search: string;
  page: number;
  pageSize: number;
  statusFilter: string;
  roleFilter: string;
};

const defaultQuery: AdminListQuery = {
  search: "",
  page: 1,
  pageSize: 10,
  statusFilter: "all",
  roleFilter: "all",
};

type UseApiAdminListOptions<T> = {
  /** Gọi API phân trang (Users, Veterans search, …). */
  fetchPage: (
    query: AdminListQuery,
    debouncedSearch: string,
    extraParams?: unknown
  ) => Promise<PaginatedResult<T>>;
  loadFailedKey?: string;
  debounceMs?: number;
  initialPageSize?: number;
  /** Tắt fetch khi false (vd. tab/view mode không active). Mặc định true. */
  enabled?: boolean;
  /**
   * Bộ lọc phụ ngoài query chuẩn (vd. date-range, userId cho audit logs).
   * Khi thay đổi (so sánh bằng JSON) sẽ tự nạp lại và reset về trang 1.
   */
  extraParams?: unknown;
};

/** Danh sách từ API có phân trang phía server. */
export function useApiAdminList<T>({
  fetchPage,
  loadFailedKey = "common.request_failed",
  debounceMs = 300,
  initialPageSize = 10,
  enabled = true,
  extraParams,
}: UseApiAdminListOptions<T>) {
  const fetchPageRef = useRef(fetchPage);
  fetchPageRef.current = fetchPage;
  const extraParamsRef = useRef(extraParams);
  extraParamsRef.current = extraParams;
  const extraParamsKey = JSON.stringify(extraParams ?? null);

  const [query, setQuery] = useState<AdminListQuery>({
    ...defaultQuery,
    pageSize: initialPageSize,
  });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(enabled);
  const [data, setData] = useState<PaginatedResult<T>>({
    data: [],
    total: 0,
    page: 1,
    pageSize: initialPageSize,
    totalPages: 0,
  });

  const queryRef = useRef(query);
  queryRef.current = query;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(query.search);
      setQuery((q) => (q.page === 1 ? q : { ...q, page: 1 }));
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [query.search, debounceMs]);

  const load = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    const q = queryRef.current;
    setLoading(true);
    try {
      const result = await fetchPageRef.current(
        q,
        debouncedSearch,
        extraParamsRef.current
      );
      setData(result);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, loadFailedKey));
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
  }, [debouncedSearch, loadFailedKey, enabled]);

  useEffect(() => {
    setQuery((q) => (q.page === 1 ? q : { ...q, page: 1 }));
  }, [extraParamsKey]);

  useEffect(() => {
    void load();
  }, [
    load,
    query.page,
    query.pageSize,
    query.statusFilter,
    query.roleFilter,
    extraParamsKey,
  ]);

  const setSearch = (search: string) => setQuery((q) => ({ ...q, search }));
  const setPage = (page: number) => setQuery((q) => ({ ...q, page }));
  const setPageSize = (pageSize: number) =>
    setQuery((q) => ({ ...q, pageSize, page: 1 }));
  const setStatusFilter = (statusFilter: string) =>
    setQuery((q) => ({ ...q, statusFilter, page: 1 }));
  const setRoleFilter = (roleFilter: string) =>
    setQuery((q) => ({ ...q, roleFilter, page: 1 }));

  return {
    query,
    data,
    loading,
    setSearch,
    setPage,
    setPageSize,
    setStatusFilter,
    setRoleFilter,
    refresh: load,
  };
}

type UseClientAdminListOptions<T extends { id: string }> = {
  /** API trả về toàn bộ mảng (Tags, Periods, Units, Regions). */
  fetchAll: () => Promise<T[]>;
  searchKeys: (keyof T)[];
  filterFn?: (item: T, statusFilter: string) => boolean;
  loadFailedKey?: string;
  initialPageSize?: number;
};

/** Tải full list một lần, search/filter/pagination trên client. */
export function useClientAdminList<T extends { id: string }>({
  fetchAll,
  searchKeys,
  filterFn,
  loadFailedKey = "common.request_failed",
  initialPageSize = 10,
}: UseClientAdminListOptions<T>) {
  const [query, setQuery] = useState<AdminListQuery>({
    ...defaultQuery,
    pageSize: initialPageSize,
  });
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PaginatedResult<T>>({
    data: [],
    total: 0,
    page: 1,
    pageSize: initialPageSize,
    totalPages: 0,
  });

  const searchKeysRef = useRef(searchKeys);
  searchKeysRef.current = searchKeys;

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const list = await fetchAll();
      setItems(list);
    } catch (e: unknown) {
      appToast.error(formatApiError(e, loadFailedKey));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [fetchAll, loadFailedKey]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const applyClientPage = useCallback(() => {
    let filtered = [...items];
    const keys = searchKeysRef.current;

    if (query.search.trim()) {
      const q = query.search.toLowerCase();
      filtered = filtered.filter((item) =>
        keys.some((key) =>
          String(item[key] ?? "")
            .toLowerCase()
            .includes(q)
        )
      );
    }

    if (filterFn && query.statusFilter !== "all") {
      filtered = filtered.filter((item) => filterFn(item, query.statusFilter));
    }

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / query.pageSize));
    const page = Math.min(query.page, totalPages);
    const start = (page - 1) * query.pageSize;

    setData((prev) => {
      const next: PaginatedResult<T> = {
        data: filtered.slice(start, start + query.pageSize),
        total,
        page,
        pageSize: query.pageSize,
        totalPages,
      };
      if (
        prev.page === next.page &&
        prev.pageSize === next.pageSize &&
        prev.total === next.total &&
        prev.totalPages === next.totalPages &&
        prev.data.length === next.data.length &&
        prev.data.every((row, i) => row === next.data[i])
      ) {
        return prev;
      }
      return next;
    });
  }, [items, query, filterFn]);

  useEffect(() => {
    if (!loading) applyClientPage();
  }, [loading, applyClientPage]);

  const setSearch = (search: string) =>
    setQuery((q) => ({ ...q, search, page: 1 }));
  const setPage = (page: number) => setQuery((q) => ({ ...q, page }));
  const setPageSize = (pageSize: number) =>
    setQuery((q) => ({ ...q, pageSize, page: 1 }));
  const setStatusFilter = (statusFilter: string) =>
    setQuery((q) => ({ ...q, statusFilter, page: 1 }));

  const refresh = useCallback(async () => {
    await loadAll();
  }, [loadAll]);

  return {
    query,
    data,
    allItems: items,
    loading,
    setSearch,
    setPage,
    setPageSize,
    setStatusFilter,
    refresh,
  };
}
