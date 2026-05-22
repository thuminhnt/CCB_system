export type CommunityEvent = {
  id: string;
  createdBy: string;
  creatorName: string;
  title: string;
  description?: string | null;
  eventType: string;
  location?: string | null;
  regionId?: string | null;
  regionName?: string | null;
  eventDate: string;
  maxParticipants?: number | null;
  currentParticipants: number;
  status: string;
  createdAt: string;
  updatedAt?: string | null;
};

export const EVENT_TYPES = [
  "meeting",
  "commemoration",
  "conference",
  "social",
] as const;

export const EVENT_STATUSES = [
  "upcoming",
  "ongoing",
  "completed",
  "cancelled",
] as const;
