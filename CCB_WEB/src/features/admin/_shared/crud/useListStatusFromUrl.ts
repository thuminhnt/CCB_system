import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";

type ListWithStatusFilter = {
  query: { statusFilter: string };
  setStatusFilter: (status: string) => void;
};

/** Áp `?status=` từ URL một lần khi mở trang admin list. */
export function useListStatusFromUrl(
  list: ListWithStatusFilter,
  allowed: readonly string[]
) {
  const [searchParams] = useSearchParams();
  const appliedRef = useRef(false);

  const setStatusFilter = list.setStatusFilter;

  useEffect(() => {
    if (appliedRef.current) return;
    const status = searchParams.get("status");
    if (!status || !allowed.includes(status)) return;
    appliedRef.current = true;
    setStatusFilter(status);
  }, [searchParams, setStatusFilter, allowed]);
}
