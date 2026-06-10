import { Search } from "lucide-react";
import { CONNECTION_SUGGESTIONS_ALL_VALUE } from "@/features/admin/connections/connectionSuggestions.constants";
import type { useConnectionSuggestionsPanel } from "@/features/admin/connections/useConnectionSuggestionsPanel";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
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
  className,
}: ConnectionSuggestionsToolbarProps) {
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
              value={unitId || CONNECTION_SUGGESTIONS_ALL_VALUE}
              onValueChange={(value) => {
                setPage(1);
                setUnitId(value === CONNECTION_SUGGESTIONS_ALL_VALUE ? "" : value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CONNECTION_SUGGESTIONS_ALL_VALUE}>{t("common.all")}</SelectItem>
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
              value={regionId || CONNECTION_SUGGESTIONS_ALL_VALUE}
              onValueChange={(value) => {
                setPage(1);
                setRegionId(value === CONNECTION_SUGGESTIONS_ALL_VALUE ? "" : value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CONNECTION_SUGGESTIONS_ALL_VALUE}>{t("common.all")}</SelectItem>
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
              value={periodId || CONNECTION_SUGGESTIONS_ALL_VALUE}
              onValueChange={(value) => {
                setPage(1);
                setPeriodId(value === CONNECTION_SUGGESTIONS_ALL_VALUE ? "" : value);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CONNECTION_SUGGESTIONS_ALL_VALUE}>{t("common.all")}</SelectItem>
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
