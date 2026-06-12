import { Search } from "lucide-react";
import { formatDdMmYyyyInput } from "@/lib/ddMmYyyy";
import type { ProvinceDetailPanelProps } from "@/features/admin/dashboard/components/provinceDetailPanel.types";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";

type ProvinceDetailFiltersBarProps = Pick<
  ProvinceDetailPanelProps,
  "metric" | "detail" | "filters" | "onFiltersChange" | "formatNumber" | "labels"
>;

export function ProvinceDetailFiltersBar({
  metric,
  detail,
  filters,
  onFiltersChange,
  formatNumber,
  labels,
}: ProvinceDetailFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3">
      {metric === "hometown" ? (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.search}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
            placeholder={labels.filterNamePlaceholder}
            className="pl-9"
          />
        </div>
      ) : null}

      {metric === "unit" ? (
        <Select value={filters.unitId} onValueChange={(value) => onFiltersChange({ unitId: value })}>
          <SelectTrigger>
            <SelectValue placeholder={labels.filterUnit} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{labels.all}</SelectItem>
            {(detail?.availableUnits ?? []).map((unit) => (
              <SelectItem key={unit.id} value={unit.id}>
                {unit.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}

      {metric === "events" ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <Select
            value={filters.status}
            onValueChange={(value) => onFiltersChange({ status: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder={labels.filterStatus} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{labels.all}</SelectItem>
              <SelectItem value="upcoming">{labels.statusUpcoming}</SelectItem>
              <SelectItem value="ongoing">{labels.statusOngoing}</SelectItem>
              <SelectItem value="completed">{labels.statusCompleted}</SelectItem>
              <SelectItem value="cancelled">{labels.statusCancelled}</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="text"
            inputMode="numeric"
            value={filters.eventDate}
            onChange={(e) => onFiltersChange({ eventDate: formatDdMmYyyyInput(e.target.value) })}
            placeholder={labels.filterEventDatePlaceholder}
            aria-label={labels.filterEventDate}
            maxLength={10}
          />
        </div>
      ) : null}

      {detail ? (
        <p className="text-xs text-muted-foreground">
          {labels.totalRecords}: {formatNumber(detail.total)}
        </p>
      ) : null}
    </div>
  );
}
