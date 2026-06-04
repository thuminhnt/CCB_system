import { Calendar, MapPin, UserRound } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import { cn } from "@/lib/utils";
import type { ActivityTimelineItem } from "@/features/admin/dashboard/dashboard.types";

type ActivityTimelineProps = {
  items: ActivityTimelineItem[];
  loading: boolean;
  locale: string;
  labels: {
    title: string;
    description: string;
    empty: string;
    loading: string;
    registeredAt: string;
    eventDate: string;
    statusRegistered: string;
    statusAttended: string;
    statusCancelled: string;
  };
};

function statusLabel(status: string, labels: ActivityTimelineProps["labels"]) {
  switch (status) {
    case "attended":
      return labels.statusAttended;
    case "cancelled":
      return labels.statusCancelled;
    default:
      return labels.statusRegistered;
  }
}

function statusClass(status: string) {
  switch (status) {
    case "attended":
      return "bg-success/15 text-success";
    case "cancelled":
      return "bg-destructive/15 text-destructive";
    default:
      return "bg-primary/15 text-primary";
  }
}

function formatDate(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function ActivityTimeline({
  items,
  loading,
  locale,
  labels,
}: ActivityTimelineProps) {
  return (
    <Card className="h-full">
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-base">{labels.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{labels.description}</p>
      </CardHeader>
      <CardContent className="max-h-[520px] overflow-y-auto p-4">
        {loading ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.loading}
          </p>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {labels.empty}
          </p>
        ) : (
          <ol className="relative flex flex-col gap-0">
            {items.map((item, index) => (
              <li key={item.id} className="relative flex gap-4 pb-6 last:pb-0">
                {index < items.length - 1 ? (
                  <span
                    aria-hidden
                    className="absolute left-[11px] top-6 h-[calc(100%-12px)] w-px bg-border"
                  />
                ) : null}
                <span className="relative z-10 mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-background">
                  <span className="size-2 rounded-full bg-primary" />
                </span>
                <div className="min-w-0 flex-1 rounded-lg border bg-muted/20 p-3">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-medium",
                        statusClass(item.status)
                      )}
                    >
                      {statusLabel(item.status, labels)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {labels.registeredAt}: {formatDate(item.registeredAt, locale)}
                    </span>
                  </div>
                  <p className="font-medium leading-snug">{item.eventTitle}</p>
                  <div className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <UserRound className="size-3.5 shrink-0" />
                      {item.veteranName}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="size-3.5 shrink-0" />
                      {labels.eventDate}: {formatDate(item.eventDate, locale)}
                    </span>
                    {item.eventLocation ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3.5 shrink-0" />
                        {item.eventLocation}
                      </span>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
