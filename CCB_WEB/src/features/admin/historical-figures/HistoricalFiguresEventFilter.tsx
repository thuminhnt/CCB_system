import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";

type HistoricalFiguresEventFilterProps = {
  eventFilterId: string;
  onEventFilterChange: (eventId: string) => void;
  events: HistoricalEvent[];
  filterLabel: string;
  allEventsLabel: string;
};

export function HistoricalFiguresEventFilter({
  eventFilterId,
  onEventFilterChange,
  events,
  filterLabel,
  allEventsLabel,
}: HistoricalFiguresEventFilterProps) {
  return (
    <Select
      value={eventFilterId || "__all__"}
      onValueChange={(value) => onEventFilterChange(value === "__all__" ? "" : value)}
    >
      <SelectTrigger
        id="figure-event-filter"
        className="w-full min-w-[180px] sm:w-[220px]"
        aria-label={filterLabel}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">{allEventsLabel}</SelectItem>
        {events.map((ev) => (
          <SelectItem key={ev.id} value={ev.id}>
            {ev.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
