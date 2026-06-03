import { RefreshCwIcon, SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useI18n } from "@/i18n/I18nProvider";

export type FilterOption = { value: string; label: string };

type TableToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  filterOptions?: FilterOption[];
  filterLabel?: string;
  secondaryFilterValue?: string;
  onSecondaryFilterChange?: (value: string) => void;
  secondaryFilterOptions?: FilterOption[];
  secondaryFilterLabel?: string;
};

export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder,
  onRefresh,
  isRefreshing,
  filterValue,
  onFilterChange,
  filterOptions,
  filterLabel,
  secondaryFilterValue,
  onSecondaryFilterChange,
  secondaryFilterOptions,
  secondaryFilterLabel,
}: TableToolbarProps) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1 sm:max-w-sm">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder ?? t("common.search")}
          className="pl-9"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {filterOptions && onFilterChange ? (
          <Select value={filterValue ?? "all"} onValueChange={onFilterChange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder={filterLabel ?? t("common.filter")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("common.all")}</SelectItem>
              {filterOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        {secondaryFilterOptions && onSecondaryFilterChange ? (
          <Select
            value={secondaryFilterValue ?? "all"}
            onValueChange={onSecondaryFilterChange}
          >
            <SelectTrigger className="w-[150px]">
              <SelectValue
                placeholder={secondaryFilterLabel ?? t("common.filter")}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("common.all")}</SelectItem>
              {secondaryFilterOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
        {onRefresh ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            disabled={isRefreshing}
            aria-label={t("common.refresh")}
          >
            <RefreshCwIcon className={isRefreshing ? "animate-spin" : undefined} />
            {t("common.refresh")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
