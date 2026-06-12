import { Search } from "lucide-react";
import {
  CONNECTION_SUGGESTIONS_ALL_VALUE,
  CONNECTION_SUGGESTIONS_SAME_PERIOD_VALUE,
  CONNECTION_SUGGESTIONS_SAME_REGION_VALUE,
  CONNECTION_SUGGESTIONS_SAME_UNIT_VALUE,
} from "@/features/admin/connections/connectionSuggestions.constants";
import {
  fromFilterSelectValue,
  toFilterSelectValue,
} from "@/features/admin/connections/connectionSuggestionsFilters";
import type { useConnectionSuggestionsPanel } from "@/features/admin/connections/useConnectionSuggestionsPanel";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

type ConnectionSuggestionsToolbarProps = Pick<
  ReturnType<typeof useConnectionSuggestionsPanel>,
  | "t"
  | "searchInput"
  | "setSearchInput"
  | "handleSearchSubmit"
  | "units"
  | "regions"
  | "periods"
  | "unitId"
  | "setUnitId"
  | "regionId"
  | "setRegionId"
  | "periodId"
  | "setPeriodId"
  | "setPage"
  | "hasActiveFilters"
  | "clearFilters"
  | "veteranId"
> & {
  className?: string;
};

export function ConnectionSuggestionsToolbar({
  t,
  searchInput,
  setSearchInput,
  handleSearchSubmit,
  units,
  regions,
  periods,
  unitId,
  setUnitId,
  regionId,
  setRegionId,
  periodId,
  setPeriodId,
  setPage,
  hasActiveFilters,
  clearFilters,
  veteranId,
  className,
}: ConnectionSuggestionsToolbarProps) {
  const canUseSameFilter = Boolean(veteranId);

  const handleFilterChange = (setter: (value: string) => void) => (value: string) => {
    setPage(1);
    setter(fromFilterSelectValue(value));
  };

  return (
    <form onSubmit={handleSearchSubmit} className={className}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t("connections.suggestions.search_placeholder")}
              className="pl-9"
            />
          </div>
          <Button type="submit" className="shrink-0 sm:w-auto">
            {t("public.search.submit")}
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-brand-brown/80">
            {t("connections.suggestions.filter_unit")}
            <Select
              value={toFilterSelectValue(unitId)}
              onValueChange={handleFilterChange(setUnitId)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CONNECTION_SUGGESTIONS_ALL_VALUE}>{t("common.all")}</SelectItem>
                <SelectItem
                  value={CONNECTION_SUGGESTIONS_SAME_UNIT_VALUE}
                  disabled={!canUseSameFilter}
                >
                  {t("connections.suggestions.filter_same_unit")}
                </SelectItem>
                <SelectSeparator />
                {units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-brand-brown/80">
            {t("connections.suggestions.filter_region")}
            <Select
              value={toFilterSelectValue(regionId)}
              onValueChange={handleFilterChange(setRegionId)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CONNECTION_SUGGESTIONS_ALL_VALUE}>{t("common.all")}</SelectItem>
                <SelectItem
                  value={CONNECTION_SUGGESTIONS_SAME_REGION_VALUE}
                  disabled={!canUseSameFilter}
                >
                  {t("connections.suggestions.filter_same_region")}
                </SelectItem>
                <SelectSeparator />
                {regions.map((region) => (
                  <SelectItem key={region.id} value={region.id}>
                    {region.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-brand-brown/80">
            {t("connections.suggestions.filter_period")}
            <Select
              value={toFilterSelectValue(periodId)}
              onValueChange={handleFilterChange(setPeriodId)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CONNECTION_SUGGESTIONS_ALL_VALUE}>{t("common.all")}</SelectItem>
                <SelectItem
                  value={CONNECTION_SUGGESTIONS_SAME_PERIOD_VALUE}
                  disabled={!canUseSameFilter}
                >
                  {t("connections.suggestions.filter_same_period")}
                </SelectItem>
                <SelectSeparator />
                {periods.map((period) => (
                  <SelectItem key={period.id} value={period.id}>
                    {period.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="text-left text-xs font-medium text-brand-red hover:underline"
          >
            {t("connections.suggestions.clear_filters")}
          </button>
        ) : null}
      </div>
    </form>
  );
}
