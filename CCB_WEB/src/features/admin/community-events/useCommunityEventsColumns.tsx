import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { adminActionsColumn } from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  communityEventStatusLabel,
  communityEventTypeLabel,
} from "@/features/admin/community-events/communityEventsPage.utils";
import { useI18n } from "@/i18n/I18nProvider";

type UseCommunityEventsColumnsOptions = {
  formatEventDate: (iso: string) => string;
  onEdit: (row: CommunityEvent) => void;
  onDelete: (row: CommunityEvent) => void;
  onRegistrations: (eventId: string) => void;
};

export function useCommunityEventsColumns({
  formatEventDate,
  onEdit,
  onDelete,
  onRegistrations,
}: UseCommunityEventsColumnsOptions) {
  const { t } = useI18n();

  return useMemo<ColumnDef<CommunityEvent, unknown>[]>(
    () => [
      {
        accessorKey: "title",
        header: t("community_events.fields.title"),
        cell: ({ row }) => (
          <div className="flex flex-col gap-0.5">
            <span className="font-medium">{row.original.title}</span>
            <span className="text-xs text-muted-foreground">
              {communityEventTypeLabel(t, row.original.eventType)}
            </span>
          </div>
        ),
      },
      {
        id: "eventDate",
        header: t("community_events.fields.event_date"),
        cell: ({ row }) => formatEventDate(row.original.eventDate),
      },
      {
        id: "participants",
        header: t("community_events.fields.participants"),
        cell: ({ row }) => {
          const max = row.original.maxParticipants;
          const cur = row.original.currentParticipants;
          return max != null ? `${cur} / ${max}` : String(cur);
        },
      },
      {
        accessorKey: "status",
        header: t("community_events.fields.status"),
        cell: ({ row }) => (
          <Badge variant="secondary">
            {communityEventStatusLabel(t, row.original.status)}
          </Badge>
        ),
      },
      adminActionsColumn<CommunityEvent>({
        t,
        entityName: t("community_events.entity_name"),
        onEdit,
        onDelete,
        moreActions: (row) => [
          {
            label: t("community_events.actions.registrations"),
            onClick: () => onRegistrations(row.id),
          },
        ],
      }),
    ],
    [t, formatEventDate, onEdit, onDelete, onRegistrations]
  );
}
