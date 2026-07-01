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
  registrationAudience: string;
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

export const REGISTRATION_AUDIENCES = ["veteran_only", "open"] as const;

export type RegistrationAudience = (typeof REGISTRATION_AUDIENCES)[number];

export function isVeteranOnlyEvent(event: Pick<CommunityEvent, "registrationAudience">) {
  return event.registrationAudience !== "open";
}
