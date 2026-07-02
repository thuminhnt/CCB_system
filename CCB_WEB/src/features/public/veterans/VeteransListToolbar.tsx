import { Search } from "lucide-react";
import { VETERANS_LIST_ALL_VALUE } from "@/features/public/veterans/veteransList.constants";
import type { useVeteransListPage } from "@/features/public/veterans/useVeteransListPage";

type VeteransListToolbarProps = Pick<
  ReturnType<typeof useVeteransListPage>,
  | "t"
  | "input"
  | "setInput"
  | "handleSubmit"
  | "units"
  | "regions"
  | "periods"
  | "unitId"
  | "regionId"
  | "periodId"
  | "statusFilter"
  | "hasFilters"
  | "updateFilter"
  | "updateStatusFilter"
  | "clearFilters"
> & {
  /** Ẩn tiêu đề trang (vd. nhúng trong Đã lưu). */
  showTitle?: boolean;
  /** Ẩn ô tìm kiếm (vd. chỉ cần bộ lọc). */
  showSearch?: boolean;
};

export function VeteransListToolbar({
  t,
  input,
  setInput,
  handleSubmit,
  units,
  regions,
  periods,
  unitId,
  regionId,
  periodId,
  statusFilter,
  hasFilters,
  updateFilter,
  updateStatusFilter,
  clearFilters,
  showTitle = true,
  showSearch = true,
}: VeteransListToolbarProps) {
  return (
    <section className="uc-portal-filter uc-veteran-toolbar">
      {showTitle ? (
        <h2 className="uc-portal-filter__title">{t("public.veterans.title")}</h2>
      ) : null}
      {showSearch ? (
        <form onSubmit={handleSubmit} className="uc-veteran-toolbar__form">
          <div className="uc-portal-filter__search">
            <Search className="uc-portal-filter__search-icon size-3.5" strokeWidth={1.75} />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("public.veterans.search_placeholder")}
              aria-label={t("public.veterans.search_placeholder")}
            />
          </div>
          <button type="submit" className="uc-portal-filter__submit">
            {t("public.search.submit")}
          </button>
        </form>
      ) : null}

      <div className="uc-veteran-toolbar__filters">
        <div className="uc-veteran-toolbar__field">
          <label htmlFor="veterans-filter-status">{t("public.veterans.filter_status")}</label>
          <select
            id="veterans-filter-status"
            value={statusFilter ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateStatusFilter(e.target.value)}
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
            <option value="active">{t("veterans.status.active")}</option>
            <option value="deceased">{t("veterans.status.deceased")}</option>
          </select>
        </div>
        <div className="uc-veteran-toolbar__field">
          <label htmlFor="veterans-filter-unit">{t("public.veterans.filter_unit")}</label>
          <select
            id="veterans-filter-unit"
            value={unitId ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateFilter("unitId", e.target.value)}
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </div>
        <div className="uc-veteran-toolbar__field">
          <label htmlFor="veterans-filter-region">{t("public.veterans.filter_region")}</label>
          <select
            id="veterans-filter-region"
            value={regionId ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateFilter("regionId", e.target.value)}
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
            {regions.map((region) => (
              <option key={region.id} value={region.id}>
                {region.name}
              </option>
            ))}
          </select>
        </div>
        <div className="uc-veteran-toolbar__field">
          <label htmlFor="veterans-filter-period">{t("public.veterans.filter_period")}</label>
          <select
            id="veterans-filter-period"
            value={periodId ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateFilter("periodId", e.target.value)}
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
            {periods.map((period) => (
              <option key={period.id} value={period.id}>
                {period.name}
              </option>
            ))}
          </select>
        </div>
        {hasFilters ? (
          <button type="button" onClick={clearFilters} className="uc-veteran-toolbar__clear">
            {t("public.veterans.clear_filters")}
          </button>
        ) : null}
      </div>
    </section>
  );
}
