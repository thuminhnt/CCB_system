import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { VeteransMapPanel } from "@/features/public/veterans/VeteransMapPanel";
import { fetchHistoricalPeriods } from "@/features/admin/periods/historicalPeriodsService";
import type { HistoricalPeriod } from "@/features/admin/periods/historicalPeriod.types";
import { fetchRegions } from "@/features/admin/regions/regionsService";
import type { Region } from "@/features/admin/regions/region.types";
import { fetchMilitaryUnits } from "@/features/admin/units/militaryUnitsService";
import type { MilitaryUnit } from "@/features/admin/units/militaryUnit.types";
import { fetchVeterans } from "@/features/admin/veterans/veteransService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { SegmentToggle } from "@/shared/ui";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";
import "@/features/public/_shared/publicPages.css";

const ALL_VALUE = "__all__";
const PAGE_SIZE = 24;

type VeteransView = "list" | "map";

function VeteranAvatar({ veteran }: { veteran: Veteran }) {
  const initials = veteran.fullName
    .split(" ")
    .slice(-2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  if (veteran.avatarUrl) {
    return (
      <img
        src={veteran.avatarUrl}
        alt={veteran.fullName}
        className="size-full object-cover"
      />
    );
  }
  return <span className="text-sm font-semibold">{initials}</span>;
}

export function VeteransListPage() {
  const { t } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const view: VeteransView = searchParams.get("view") === "map" ? "map" : "list";
  const search = searchParams.get("search") ?? "";
  const unitId = searchParams.get("unitId") ?? undefined;
  const regionId = searchParams.get("regionId") ?? undefined;
  const periodId = searchParams.get("periodId") ?? undefined;

  const [input, setInput] = useState(search);
  const [items, setItems] = useState<Veteran[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [units, setUnits] = useState<MilitaryUnit[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [periods, setPeriods] = useState<HistoricalPeriod[]>([]);

  const viewOptions = useMemo(
    () => [
      { value: "list" as const, label: t("public.veterans.tabs.list") },
      { value: "map" as const, label: t("public.veterans.tabs.map") },
    ],
    [t]
  );

  useEffect(() => {
    setInput(search);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      fetchMilitaryUnits(),
      fetchRegions(),
      fetchHistoricalPeriods(),
    ])
      .then(([unitList, regionList, periodList]) => {
        if (cancelled) return;
        setUnits(unitList);
        setRegions(regionList);
        setPeriods(periodList);
      })
      .catch(() => {
        if (!cancelled) {
          setUnits([]);
          setRegions([]);
          setPeriods([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (view !== "list") return;

    let cancelled = false;
    setLoading(true);
    setPage(1);
    void fetchVeterans({
      page: 1,
      pageSize: PAGE_SIZE,
      search: search || undefined,
      status: "active",
      unitId,
      regionId,
      periodId,
    })
      .then((result) => {
        if (!cancelled) {
          setItems(result.data);
          const tc = (result as { totalCount?: number }).totalCount;
          setTotalCount(tc ?? null);
          setHasMore(result.data.length === PAGE_SIZE);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setItems([]);
          setTotalCount(null);
          setHasMore(false);
          appToast.error(formatApiError(e, t, "public.veterans.load_failed"));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [view, search, unitId, regionId, periodId, t]);

  const setView = (nextView: VeteransView) => {
    const params = new URLSearchParams(searchParams);
    if (nextView === "map") params.set("view", "map");
    else params.delete("view");
    setSearchParams(params);
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setLoadingMore(true);
    void fetchVeterans({
      page: nextPage,
      pageSize: PAGE_SIZE,
      search: search || undefined,
      status: "active",
      unitId,
      regionId,
      periodId,
    })
      .then((result) => {
        setItems((prev) => [...prev, ...result.data]);
        setPage(nextPage);
        setHasMore(result.data.length === PAGE_SIZE);
      })
      .catch((e: unknown) => {
        appToast.error(formatApiError(e, t, "public.veterans.load_failed"));
      })
      .finally(() => {
        setLoadingMore(false);
      });
  };

  const updateFilter = (key: "unitId" | "regionId" | "periodId", value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value === ALL_VALUE) params.delete(key);
    else params.set(key, value);
    setSearchParams(params);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    const trimmed = input.trim();
    if (trimmed) params.set("search", trimmed);
    else params.delete("search");
    setSearchParams(params);
  };

  const clearFilters = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("unitId");
    params.delete("regionId");
    params.delete("periodId");
    setSearchParams(params);
  };

  const handleProvinceSelect = (province: { regionId: string }) => {
    const params = new URLSearchParams(searchParams);
    params.set("regionId", province.regionId);
    params.delete("view");
    setSearchParams(params);
  };

  const hasFilters = Boolean(unitId || regionId || periodId);

  return (
    <>
      <PageMeta title={t("public.veterans.title")} description={t("public.veterans.description")} />
      <div className="public-page">
        <div className="public-page__header">
          <p className="public-page__eyebrow">{t("public.veterans.eyebrow")}</p>
          <h1 className="public-page__title">{t("public.veterans.title")}</h1>
          <p className="public-page__desc">{t("public.veterans.description")}</p>
          <div className="mt-5 flex justify-center">
            <SegmentToggle
              value={view}
              onChange={setView}
              options={viewOptions}
              ariaLabel={t("public.veterans.tabs.label")}
            />
          </div>
        </div>

        <div className="public-page__body max-w-5xl">
          {view === "map" ? (
            <VeteransMapPanel onProvinceSelect={handleProvinceSelect} />
          ) : (
            <>
              <form
                onSubmit={handleSubmit}
                className="mb-4 flex gap-2 rounded-2xl border border-brand-red/15 bg-white p-4"
              >
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-brown/40" />
                  <input
                    type="search"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t("public.veterans.search_placeholder")}
                    className="w-full rounded-lg border border-brand-red/20 py-2 pr-3 pl-9 text-sm outline-none focus:border-brand-red/50"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-brand-red px-4 py-2 text-sm font-medium text-brand-cream"
                >
                  {t("public.search.submit")}
                </button>
              </form>

              <div className="mb-6 grid gap-3 rounded-2xl border border-brand-red/15 bg-white p-4 sm:grid-cols-3">
                <label className="flex flex-col gap-1 text-xs font-medium text-brand-brown/80">
                  {t("public.veterans.filter_unit")}
                  <select
                    value={unitId ?? ALL_VALUE}
                    onChange={(e) => updateFilter("unitId", e.target.value)}
                    className="rounded-lg border border-brand-red/20 px-2 py-2 text-sm outline-none focus:border-brand-red/50"
                  >
                    <option value={ALL_VALUE}>{t("common.all")}</option>
                    {units.map((unit) => (
                      <option key={unit.id} value={unit.id}>
                        {unit.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-brand-brown/80">
                  {t("public.veterans.filter_region")}
                  <select
                    value={regionId ?? ALL_VALUE}
                    onChange={(e) => updateFilter("regionId", e.target.value)}
                    className="rounded-lg border border-brand-red/20 px-2 py-2 text-sm outline-none focus:border-brand-red/50"
                  >
                    <option value={ALL_VALUE}>{t("common.all")}</option>
                    {regions.map((region) => (
                      <option key={region.id} value={region.id}>
                        {region.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-brand-brown/80">
                  {t("public.veterans.filter_period")}
                  <select
                    value={periodId ?? ALL_VALUE}
                    onChange={(e) => updateFilter("periodId", e.target.value)}
                    className="rounded-lg border border-brand-red/20 px-2 py-2 text-sm outline-none focus:border-brand-red/50"
                  >
                    <option value={ALL_VALUE}>{t("common.all")}</option>
                    {periods.map((period) => (
                      <option key={period.id} value={period.id}>
                        {period.name}
                      </option>
                    ))}
                  </select>
                </label>
                {hasFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="sm:col-span-3 text-left text-xs font-medium text-brand-red hover:underline"
                  >
                    {t("public.veterans.clear_filters")}
                  </button>
                ) : null}
              </div>

              {loading ? (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <li
                      key={i}
                      className="public-card h-24 animate-pulse bg-brand-red/5"
                    />
                  ))}
                </ul>
              ) : items.length === 0 ? (
                <p className="public-empty">{t("public.veterans.empty")}</p>
              ) : (
                <>
                  {totalCount !== null ? (
                    <p className="mb-3 text-xs text-brand-brown/50">
                      {t("public.veterans.results_count", { count: totalCount })}
                    </p>
                  ) : null}
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {items.map((v) => (
                      <li key={v.id}>
                        <Link to={`/veterans/${v.id}`} className="public-card flex h-full gap-3">
                          <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-red/10 text-brand-red">
                            <VeteranAvatar veteran={v} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-1">
                              <p className="public-card__title">{v.fullName}</p>
                              {v.status === "deceased" ? (
                                <span className="mt-0.5 shrink-0 rounded-full bg-brand-brown/10 px-2 py-0.5 text-[10px] text-brand-brown/60">
                                  {t("public.veterans.deceased_badge")}
                                </span>
                              ) : null}
                            </div>
                            {v.hometown ? (
                              <p className="public-card__meta">{v.hometown}</p>
                            ) : null}
                            {v.birthYear ? (
                              <p className="mt-1 text-xs text-brand-brown/60">
                                {v.birthYear}
                                {v.deathYear ? ` — ${v.deathYear}` : ""}
                              </p>
                            ) : null}
                            {v.achievements ? (
                              <p className="mt-1.5 line-clamp-2 text-xs text-brand-brown/70">
                                {v.achievements}
                              </p>
                            ) : null}
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {hasMore ? (
                    <div className="mt-6 flex justify-center">
                      <button
                        type="button"
                        onClick={loadMore}
                        disabled={loadingMore}
                        className="rounded-lg border border-brand-red/30 px-6 py-2 text-sm font-medium text-brand-red hover:bg-brand-red/5 disabled:opacity-50"
                      >
                        {loadingMore ? t("common.loading") : t("public.veterans.load_more")}
                      </button>
                    </div>
                  ) : null}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
