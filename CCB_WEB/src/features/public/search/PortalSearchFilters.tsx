import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, Search } from "lucide-react";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { searchSuggest } from "@/features/public/search/searchService";
import type { SearchItem } from "@/features/public/search/search.types";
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
  const [suggestions, setSuggestions] = useState<SearchItem[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const suggestRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setKeyword(qFromUrl);
    setPeriodId(searchParams.get("periodId"));
    setRegionId(searchParams.get("regionId"));
    setTagId(searchParams.get("tagId"));
  }, [qFromUrl, searchParams]);

  useEffect(() => {
    const trimmed = keyword.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const result = await searchSuggest(trimmed, 6);
        if (!cancelled) {
          setSuggestions(result.items);
          setSuggestOpen(result.items.length > 0);
        }
      } catch {
        if (!cancelled) setSuggestions([]);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [keyword]);

  useEffect(() => {
    function onDocClick(event: MouseEvent) {
      if (!suggestRef.current?.contains(event.target as Node)) {
        setSuggestOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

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

  const typeLabel = (type: string) => {
    const key = `public.search.types.${type}`;
    const label = t(key);
    return label === key ? type : label;
  };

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
        <div className="uc-portal-filter__search uc-search-suggest" ref={suggestRef}>
          <Search className="uc-portal-filter__search-icon size-3.5" strokeWidth={1.75} />
          <input
            type="search"
            placeholder={t("public.search.placeholder")}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            onFocus={() => suggestions.length > 0 && setSuggestOpen(true)}
            aria-label={t("public.search.placeholder")}
            aria-expanded={suggestOpen}
            aria-controls="search-suggest-list"
            autoComplete="off"
          />
          {suggestOpen && suggestions.length > 0 ? (
            <ul id="search-suggest-list" className="uc-search-suggest__list" role="listbox">
              {suggestions.map((item) => (
                <li key={`${item.type}-${item.id}`} role="option">
                  <button
                    type="button"
                    className="uc-search-suggest__item"
                    onClick={() => {
                      setKeyword(item.title);
                      setSuggestOpen(false);
                      const params = new URLSearchParams();
                      params.set("q", item.title);
                      if (periodId) params.set("periodId", periodId);
                      if (regionId) params.set("regionId", regionId);
                      if (tagId) params.set("tagId", tagId);
                      setSearchParams(params, { replace: true });
                    }}
                  >
                    {item.title}
                    <span className="uc-search-suggest__type">{typeLabel(item.type)}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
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
