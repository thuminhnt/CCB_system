import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  fetchVeteransByHometownRegion,
  fetchVeteransProvinceDistribution,
} from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import type {
  ProvinceDistribution,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

export const VETERANS_MAP_PROVINCE_PAGE_SIZE = 10;

export function useVeteransProvinceMap() {
  const { t } = useI18n();
  const [distribution, setDistribution] = useState<ProvinceDistribution | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<SelectedProvince | null>(null);
  const [provinceVeterans, setProvinceVeterans] = useState<Veteran[]>([]);
  const [provinceTotal, setProvinceTotal] = useState(0);
  const [provincePage, setProvincePage] = useState(1);
  const [provinceTotalPages, setProvinceTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loadingDistribution, setLoadingDistribution] = useState(true);
  const [loadingProvinceVeterans, setLoadingProvinceVeterans] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadDistribution = useCallback(async () => {
    setLoadingDistribution(true);
    try {
      const data = await fetchVeteransProvinceDistribution("hometown");
      setDistribution(data);
    } catch (reason: unknown) {
      setDistribution(null);
      appToast.error(formatApiError(reason, t, "public.veterans.map_load_failed"));
    } finally {
      setLoadingDistribution(false);
    }
  }, [t]);

  const loadProvinceVeterans = useCallback(
    async (province: SelectedProvince, page: number, searchTerm: string) => {
      setLoadingProvinceVeterans(true);
      try {
        const result = await fetchVeteransByHometownRegion({
          regionId: province.regionId,
          page,
          pageSize: VETERANS_MAP_PROVINCE_PAGE_SIZE,
          search: searchTerm.trim() || undefined,
        });
        setProvinceVeterans(result.data);
        setProvinceTotal(result.total);
        setProvincePage(result.page);
        setProvinceTotalPages(result.totalPages);
      } catch (reason: unknown) {
        setProvinceVeterans([]);
        setProvinceTotal(0);
        setProvinceTotalPages(1);
        appToast.error(formatApiError(reason, t, "public.veterans.load_failed"));
      } finally {
        setLoadingProvinceVeterans(false);
      }
    },
    [t]
  );

  const selectProvince = useCallback((province: SelectedProvince | null) => {
    setSelectedProvince(province);
    setSearchInput("");
    setSearch("");
    setProvincePage(1);
    if (!province) {
      setProvinceVeterans([]);
      setProvinceTotal(0);
      setProvinceTotalPages(1);
    }
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setProvincePage(1);
  };

  const goToPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > provinceTotalPages) return;
    setProvincePage(nextPage);
  };

  useEffect(() => {
    void loadDistribution();
  }, [loadDistribution]);

  useEffect(() => {
    if (!selectedProvince) return;

    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);

    const delay = search ? 300 : 0;
    searchDebounceRef.current = setTimeout(() => {
      void loadProvinceVeterans(selectedProvince, provincePage, search);
    }, delay);

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [loadProvinceVeterans, provincePage, search, selectedProvince]);

  return {
    distribution,
    selectedProvince,
    selectProvince,
    provinceVeterans,
    provinceTotal,
    provincePage,
    provinceTotalPages,
    searchInput,
    setSearchInput,
    handleSearchSubmit,
    goToPage,
    loadingDistribution,
    loadingProvinceVeterans,
    loading: loadingDistribution,
  };
}
