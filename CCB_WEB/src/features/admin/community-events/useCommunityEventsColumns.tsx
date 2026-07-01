import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  adminActionsColumn,
  TableTextCell,
} from "@/features/admin/_shared/crud";
import { Badge } from "@/ui/badge";
import type { CommunityEvent } from "@/features/admin/community-events/communityEvent.types";
import {
  communityEventStatusLabel,
  communityEventTypeLabel,
} from "@/features/admin/community-events/communityEventsPage.utils";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";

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
  const { t, locale } = useI18n();

  return useMemo<ColumnDef<CommunityEvent, unknown>[]>(
    () => [
      {
        accessorKey: "title",
        header: t("community_events.fields.title"),
        cell: ({ row }) => (
          <span className="font-medium">{row.original.title}</span>
        ),
      },
      {
        accessorKey: "eventType",
        header: t("community_events.fields.event_type"),
        cell: ({ row }) => communityEventTypeLabel(t, row.original.eventType),
      },
      {
        id: "eventDate",
        header: t("community_events.fields.event_date"),
        cell: ({ row }) => formatEventDate(row.original.eventDate),
      },
      {
        accessorKey: "location",
        header: t("community_events.fields.location"),
        cell: ({ row }) => <TableTextCell value={row.original.location} />,
      },
      {
        accessorKey: "regionName",
        header: t("community_events.fields.region"),
        cell: ({ row }) => <TableTextCell value={row.original.regionName} />,
      },
      {
        accessorKey: "creatorName",
        header: t("community_events.fields.creator"),
        cell: ({ row }) => <TableTextCell value={row.original.creatorName} />,
      },
      {
        accessorKey: "description",
        header: t("community_events.fields.description"),
        cell: ({ row }) => (
          <TableTextCell value={row.original.description} muted clamp />
        ),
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
        accessorKey: "registrationAudience",
        header: t("community_events.fields.registration_audience"),
        cell: ({ row }) =>
          t(`community_events.registration_audience.${row.original.registrationAudience ?? "veteran_only"}`),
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
      {
        accessorKey: "createdAt",
        header: t("community_events.fields.created_at"),
        cell: ({ row }) => formatLocaleDate(row.original.createdAt, locale),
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
    [t, locale, formatEventDate, onEdit, onDelete, onRegistrations]
  );
}
