import { Calendar, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";
import type { ProvinceDetailPanelProps } from "@/features/admin/dashboard/components/provinceDetailPanel.types";
import {
  provinceEventStatusClass,
  provinceEventStatusLabel,
} from "@/features/admin/dashboard/components/provinceDetailPanel.utils";

type ProvinceDetailEventsListProps = Pick<
  ProvinceDetailPanelProps,
  "detail" | "locale" | "formatNumber" | "labels"
>;

export function ProvinceDetailEventsList({
  detail,
  locale,
  formatNumber,
  labels,
}: ProvinceDetailEventsListProps) {
  if (!detail || detail.events.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{labels.empty}</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {detail.events.map((event) => (
        <li key={event.id} className="rounded-lg border bg-muted/20 p-3">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium",
                provinceEventStatusClass(event.status)
              )}
            >
              {provinceEventStatusLabel(event.status, labels)}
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
  );
}
