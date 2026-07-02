import type { ReactNode } from "react";
import { RefreshCwIcon, SearchIcon } from "lucide-react";
import { Button } from "@/ui/button";
import { Input } from "@/ui/input";
import { Spinner } from "@/ui/spinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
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
  /** Cùng hàng với ô search — vd. chọn sự kiện. */
  toolbarInlineExtra?: ReactNode;
  /** Ẩn ô search khi API không hỗ trợ full-text (vd. audit logs). */
  hideSearch?: boolean;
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
  toolbarInlineExtra,
  hideSearch,
}: TableToolbarProps) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        {hideSearch ? null : (
          <div className="relative min-w-0 flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder ?? t("common.search")}
              className="w-full pl-9"
            />
          </div>
        )}
        {toolbarInlineExtra ? (
          <div className="w-full shrink-0 sm:w-auto">{toolbarInlineExtra}</div>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {filterOptions && onFilterChange ? (
          <Select value={filterValue ?? "all"} onValueChange={onFilterChange}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder={filterLabel ?? t("common.filter")} />
            </SelectTrigger>
            <SelectContent>
              {/* "all" is always first — pages must NOT pass { value: "all" } in filterOptions (§9.3) */}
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
              {/* "all" is always first — pages must NOT pass { value: "all" } in filterOptions (§9.3) */}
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
            {isRefreshing ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <RefreshCwIcon data-icon="inline-start" />
            )}
            {t("common.refresh")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
