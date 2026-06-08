import { Building2, Calendar, MapPin, Search, UserRound } from "lucide-react";
import { Input } from "@/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { cn } from "@/lib/utils";
import { formatDdMmYyyyInput } from "@/lib/ddMmYyyy";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import type { ProvinceDetailFilters } from "@/features/admin/dashboard/useDashboardCommunity";
import type {
  ProvinceDetail,
  ProvinceDistributionMetric,
  SelectedProvince,
} from "@/features/admin/dashboard/dashboard.types";

type ProvinceDetailPanelProps = {
  metric: ProvinceDistributionMetric;
  selectedProvince: SelectedProvince | null;
  detail: ProvinceDetail | null;
  filters: ProvinceDetailFilters;
  onFiltersChange: (patch: Partial<ProvinceDetailFilters>) => void;
  loading: boolean;
  locale: string;
  formatNumber: (value: number) => string;
  labels: {
    titleHometown: string;
    titleUnit: string;
    titleEvents: string;
    description: string;
    selectProvince: string;
    empty: string;
    loading: string;
    totalRecords: string;
    filterName: string;
    filterNamePlaceholder: string;
    filterUnit: string;
    filterStatus: string;
    filterEventDate: string;
    filterEventDatePlaceholder: string;
    hometown: string;
    unit: string;
    region: string;
    period: string;
    years: string;
    role: string;
    eventDate: string;
    location: string;
    participants: string;
    statusUpcoming: string;
    statusOngoing: string;
    statusCompleted: string;
    statusCancelled: string;
    all: string;
  };
};

function formatYearRange(start: number, end: number | null) {
  return end ? `${start} – ${end}` : `${start}`;
}

function eventStatusLabel(status: string, labels: ProvinceDetailPanelProps["labels"]) {
  switch (status) {
    case "ongoing":
      return labels.statusOngoing;
    case "completed":
      return labels.statusCompleted;
    case "cancelled":
      return labels.statusCancelled;
    default:
      return labels.statusUpcoming;
  }
}

function eventStatusClass(status: string) {
  switch (status) {
    case "ongoing":
      return "bg-primary/15 text-primary";
    case "completed":
      return "bg-success/15 text-success";
    case "cancelled":
      return "bg-destructive/15 text-destructive";
    default:
      return "bg-accent/30 text-accent-foreground";
  }
}

function panelTitle(metric: ProvinceDistributionMetric, labels: ProvinceDetailPanelProps["labels"]) {
  switch (metric) {
    case "unit":
      return labels.titleUnit;
    case "events":
      return labels.titleEvents;
    default:
      return labels.titleHometown;
  }
}

export function ProvinceDetailPanel({
  metric,
  selectedProvince,
  detail,
  filters,
  onFiltersChange,
  loading,
  locale,
  formatNumber,
  labels,
}: ProvinceDetailPanelProps) {
  const title = panelTitle(metric, labels);

  return (
    <Card className="h-full">
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-base">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {selectedProvince
            ? `${labels.description} ${selectedProvince.regionName}`
            : labels.selectProvince}
        </p>
      </CardHeader>
      <CardContent className="flex max-h-[520px] flex-col gap-4 overflow-hidden p-4">
        {selectedProvince ? (
          <>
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
                <Select
                  value={filters.unitId}
                  onValueChange={(value) => onFiltersChange({ unitId: value })}
                >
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
                    onChange={(e) =>
                      onFiltersChange({ eventDate: formatDdMmYyyyInput(e.target.value) })
                    }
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

            <div className="min-h-0 flex-1 overflow-y-auto">
              {loading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {labels.loading}
                </p>
              ) : metric === "events" ? (
                detail?.events.length === 0 ? (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    {labels.empty}
                  </p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {detail?.events.map((event) => (
                      <li
                        key={event.id}
                        className="rounded-lg border bg-muted/20 p-3"
                      >
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-xs font-medium",
                              eventStatusClass(event.status)
                            )}
                          >
                            {eventStatusLabel(event.status, labels)}
                          </span>
                        </div>
                        <p className="font-medium leading-snug">{event.title}</p>
                        <div className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="size-3 shrink-0" />
                            {labels.eventDate}:{" "}
                            {formatLocaleDateTime(event.eventDate, locale, {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </span>
                          {event.location ? (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin className="size-3 shrink-0" />
                              {event.location}
                            </span>
                          ) : null}
                          <span className="text-xs">
                            {labels.participants}: {formatNumber(event.currentParticipants)}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )
              ) : detail?.veterans.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  {labels.empty}
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {detail?.veterans.map((veteran) => (
                    <li
                      key={veteran.id}
                      className="rounded-lg border bg-muted/20 p-3"
                    >
                      <p className="inline-flex items-center gap-1.5 font-medium">
                        <UserRound className="size-3.5 shrink-0 text-muted-foreground" />
                        {veteran.fullName}
                      </p>
                      {metric === "hometown" && veteran.hometown ? (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {labels.hometown}: {veteran.hometown}
                        </p>
                      ) : null}
                      {metric === "unit" && veteran.serviceRecords.length > 0 ? (
                        <ul className="mt-2 flex flex-col gap-2">
                          {veteran.serviceRecords.map((record) => (
                            <li
                              key={record.id}
                              className="rounded-md border bg-background/60 px-2.5 py-2 text-sm"
                            >
                              <div className="flex flex-col gap-1 text-muted-foreground">
                                {record.unitName ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <Building2 className="size-3 shrink-0" />
                                    {labels.unit}: {record.unitName}
                                  </span>
                                ) : null}
                                {record.regionName ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <MapPin className="size-3 shrink-0" />
                                    {labels.region}: {record.regionName}
                                  </span>
                                ) : null}
                                {record.periodName ? (
                                  <span>{labels.period}: {record.periodName}</span>
                                ) : null}
                                <span>
                                  {labels.years}: {formatYearRange(record.startYear, record.endYear)}
                                </span>
                                {record.roleTitle ? (
                                  <span>
                                    {labels.role}: {record.roleTitle}
                                  </span>
                                ) : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        ) : (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.selectProvince}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
