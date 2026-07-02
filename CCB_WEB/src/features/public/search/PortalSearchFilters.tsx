import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, Search } from "lucide-react";
import { searchSuggest } from "@/features/public/search/searchService";
import type { SearchItem } from "@/features/public/search/search.types";
import { PortalSearchFilterChips } from "@/features/public/search/PortalSearchFilterChips";
import { useI18n } from "@/i18n/I18nProvider";

export function PortalSearchFilters() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();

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

      <PortalSearchFilterChips
        periodId={periodId}
        regionId={regionId}
        tagId={tagId}
        onPeriodChange={setPeriodId}
        onRegionChange={setRegionId}
        onTagChange={setTagId}
      />
    </section>
  );
}
