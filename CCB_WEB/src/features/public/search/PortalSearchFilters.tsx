import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, Search } from "lucide-react";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";
import { ContentLoadingState } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";

type FilterChip = { id: string | null; label: string };

export function PortalSearchFilters() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const { loading, periods, tags } = useUserSidebarData();
  const [regions, setRegions] = useState<FilterChip[]>([{ id: null, label: "all" }]);
  const [regionsLoading, setRegionsLoading] = useState(true);

  const qFromUrl = searchParams.get("q") ?? searchParams.get("keyword") ?? "";
  const [keyword, setKeyword] = useState(qFromUrl);
  const [periodId, setPeriodId] = useState<string | null>(searchParams.get("periodId"));
  const [regionId, setRegionId] = useState<string | null>(searchParams.get("regionId"));
  const [tagId, setTagId] = useState<string | null>(searchParams.get("tagId"));

  useEffect(() => {
    setKeyword(qFromUrl);
    setPeriodId(searchParams.get("periodId"));
    setRegionId(searchParams.get("regionId"));
    setTagId(searchParams.get("tagId"));
  }, [qFromUrl, searchParams]);

  useEffect(() => {
    let cancelled = false;
    setRegionsLoading(true);
    async function loadRegions() {
      try {
        const rows = await fetchRegions();
        if (cancelled) return;
        setRegions([
          { id: null, label: "all" },
          ...rows.map((region: Region) => ({ id: region.id, label: region.name })),
        ]);
      } catch {
        if (!cancelled) setRegions([{ id: null, label: "all" }]);
      } finally {
        if (!cancelled) setRegionsLoading(false);
      }
    }
    void loadRegions();
    return () => {
      cancelled = true;
    };
  }, []);

  const resolveChipLabel = useMemo(
    () => (chip: FilterChip) =>
      chip.label === "all" ? t("user_sidebar.filter_all") : chip.label,
    [t]
  );

  const applyFilters = () => {
    const params = new URLSearchParams();
    const trimmed = keyword.trim();
    if (trimmed) params.set("q", trimmed);
    if (periodId) params.set("periodId", periodId);
    if (regionId) params.set("regionId", regionId);
    if (tagId) params.set("tagId", tagId);
    setSearchParams(params, { replace: true });
  };

  const filtersLoading = loading || regionsLoading;

  return (
    <section className="uc-portal-filter uc-search-filter">
      <h2 className="uc-portal-filter__title">{t("public.search.filters_title")}</h2>
      <form
        className="uc-search-filter__form"
        onSubmit={(event) => {
          event.preventDefault();
          applyFilters();
        }}
      >
        <div className="uc-portal-filter__search">
          <Search className="uc-portal-filter__search-icon size-3.5" strokeWidth={1.75} />
          <input
            type="search"
            placeholder={t("public.search.placeholder")}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            aria-label={t("public.search.placeholder")}
          />
        </div>
        <button type="submit" className="uc-portal-filter__submit">
          <Filter className="size-3.5" strokeWidth={1.75} />
          {t("public.search.submit")}
        </button>
      </form>

      {filtersLoading ? (
        <ContentLoadingState
          variant="plain"
          layout="inline"
          className="uc-search-filter__loading"
          spinnerClassName="size-3.5"
        />
      ) : (
        <>
          <FilterChipGroup
            label={t("user_sidebar.period_label")}
            chips={periods}
            activeId={periodId}
            onChange={setPeriodId}
            resolveLabel={resolveChipLabel}
          />
          <FilterChipGroup
            label={t("user_history.filter_region")}
            chips={regions}
            activeId={regionId}
            onChange={setRegionId}
            resolveLabel={resolveChipLabel}
          />
          <FilterChipGroup
            label={t("user_sidebar.event_label")}
            chips={tags}
            activeId={tagId}
            onChange={setTagId}
            resolveLabel={resolveChipLabel}
          />
        </>
      )}
    </section>
  );
}

function FilterChipGroup({
  label,
  chips,
  activeId,
  onChange,
  resolveLabel,
}: {
  label: string;
  chips: FilterChip[];
  activeId: string | null;
  onChange: (id: string | null) => void;
  resolveLabel: (chip: FilterChip) => string;
}) {
  return (
    <div className="uc-portal-chip-group">
      <p className="uc-portal-chip-group__label">{label}</p>
      <div className="uc-portal-chip-group__list">
        {chips.map((chip) => (
          <button
            key={chip.id ?? "all"}
            type="button"
            className={
              activeId === chip.id ? "uc-portal-chip uc-portal-chip--active" : "uc-portal-chip"
            }
            onClick={() => onChange(chip.id)}
          >
            {resolveLabel(chip)}
          </button>
        ))}
      </div>
    </div>
  );
}
