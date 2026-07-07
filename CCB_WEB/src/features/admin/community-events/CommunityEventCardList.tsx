import { useState } from "react";
import { CalendarIcon, MapPinIcon, UsersIcon } from "lucide-react";
import { EmptyState } from "@/features/admin/_shared/crud/EmptyState";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  communityEventStatusLabel,
  communityEventStatusVariant,
  communityEventTypeLabel,
} from "@/features/admin/community-events/communityEventsPage.utils";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

type CommunityEventCardListProps = {
  t: (key: string, params?: Record<string, string | number>) => string;
  data: CommunityEvent[];
  emptyTitle: string;
  emptyDescription: string;
  formatEventDate: (iso: string) => string;
  formatCreatedAt: (iso: string) => string;
  onEdit: (event: CommunityEvent) => void;
  onDelete: (event: CommunityEvent) => void;
  onRegistrations: (eventId: string) => void;
};

function EventCard({
  event,
  t,
  formatEventDate,
  formatCreatedAt,
  onEdit,
  onDelete,
  onRegistrations,
}: {
  event: CommunityEvent;
  t: CommunityEventCardListProps["t"];
  formatEventDate: CommunityEventCardListProps["formatEventDate"];
  formatCreatedAt: CommunityEventCardListProps["formatCreatedAt"];
  onEdit: CommunityEventCardListProps["onEdit"];
  onDelete: CommunityEventCardListProps["onDelete"];
  onRegistrations: CommunityEventCardListProps["onRegistrations"];
}) {
  const [showTechnical, setShowTechnical] = useState(false);
  const max = event.maxParticipants;
  const participantsLabel =
    max != null
      ? t("community_events.card.participants_count", {
          current: event.currentParticipants,
          max,
        })
      : String(event.currentParticipants);
  const audienceKey = `community_events.registration_audience.${event.registrationAudience ?? "veteran_only"}`;

  return (
    <li className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="text-base font-semibold leading-snug text-foreground">{event.title}</h3>
          <Badge variant={communityEventStatusVariant(event.status)} className="text-xs">
            {communityEventStatusLabel(t, event.status)}
          </Badge>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className="text-xs font-normal">
            {communityEventTypeLabel(t, event.eventType)}
          </Badge>
          <Badge variant="outline" className="text-xs font-normal">
            {t(audienceKey)}
          </Badge>
        </div>

        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <CalendarIcon className="size-4 shrink-0 text-brand-red" aria-hidden />
            {formatEventDate(event.eventDate)}
          </p>
          {event.location?.trim() ? (
            <p className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0 text-brand-red" aria-hidden />
              <span>
                {event.location}
                {event.regionName ? ` · ${event.regionName}` : ""}
              </span>
            </p>
          ) : event.regionName ? (
            <p className="flex items-center gap-2">
              <MapPinIcon className="size-4 shrink-0 text-brand-red" aria-hidden />
              {event.regionName}
            </p>
          ) : null}
          <p className="flex items-center gap-2">
            <UsersIcon className="size-4 shrink-0 text-brand-red" aria-hidden />
            <span>
              <span className="font-medium text-foreground/80">
                {t("community_events.fields.participants")}
              </span>
              {": "}
              {participantsLabel}
            </span>
          </p>
        </div>

        {event.description?.trim() ? (
          <p className="line-clamp-2 text-sm text-muted-foreground">{event.description}</p>
        ) : null}
      </div>

      <div className="border-t pt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs text-muted-foreground"
          onClick={() => setShowTechnical((v) => !v)}
        >
          {showTechnical ? t("common.hide_technical") : t("common.show_technical")}
        </Button>
        {showTechnical ? (
          <dl className="mt-1 space-y-1 rounded-lg bg-muted/40 p-3 text-xs">
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("community_events.fields.creator")}
              </dt>
              <dd>{event.creatorName}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="shrink-0 font-medium text-muted-foreground">
                {t("community_events.fields.created_at")}
              </dt>
              <dd>{formatCreatedAt(event.createdAt)}</dd>
            </div>
          </dl>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2 border-t pt-3">
        <Button type="button" size="sm" variant="outline" onClick={() => onRegistrations(event.id)}>
          {t("community_events.actions.registrations")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={() => onEdit(event)}>
          {t("common.edit")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => onDelete(event)}
        >
          {t("common.delete")}
        </Button>
      </div>
    </li>
  );
}

export function CommunityEventCardList({
  t,
  data,
  emptyTitle,
  emptyDescription,
  formatEventDate,
  formatCreatedAt,
  onEdit,
  onDelete,
  onRegistrations,
}: CommunityEventCardListProps) {
  if (data.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <ul className="grid gap-3">
      {data.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          t={t}
          formatEventDate={formatEventDate}
          formatCreatedAt={formatCreatedAt}
          onEdit={onEdit}
          onDelete={onDelete}
          onRegistrations={onRegistrations}
        />
      ))}
    </ul>
  );
}
