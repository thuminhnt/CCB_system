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
>;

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
}: VeteransListToolbarProps) {
  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="mb-4 flex gap-2 rounded-2xl border border-border bg-card p-4"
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

      <div className="mb-6 grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-medium text-brand-brown/80">
          {t("public.veterans.filter_status")}
          <select
            value={statusFilter ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateStatusFilter(e.target.value)}
            className="rounded-lg border border-brand-red/20 px-2 py-2 text-sm outline-none focus:border-brand-red/50"
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
            <option value="active">{t("veterans.status.active")}</option>
            <option value="deceased">{t("veterans.status.deceased")}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-brand-brown/80">
          {t("public.veterans.filter_unit")}
          <select
            value={unitId ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateFilter("unitId", e.target.value)}
            className="rounded-lg border border-brand-red/20 px-2 py-2 text-sm outline-none focus:border-brand-red/50"
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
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
            value={regionId ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateFilter("regionId", e.target.value)}
            className="rounded-lg border border-brand-red/20 px-2 py-2 text-sm outline-none focus:border-brand-red/50"
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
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
            value={periodId ?? VETERANS_LIST_ALL_VALUE}
            onChange={(e) => updateFilter("periodId", e.target.value)}
            className="rounded-lg border border-brand-red/20 px-2 py-2 text-sm outline-none focus:border-brand-red/50"
          >
            <option value={VETERANS_LIST_ALL_VALUE}>{t("common.all")}</option>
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
            className="text-left text-xs font-medium text-brand-red hover:underline sm:col-span-2 lg:col-span-4"
          >
            {t("public.veterans.clear_filters")}
          </button>
        ) : null}
      </div>
    </>
  );
}
