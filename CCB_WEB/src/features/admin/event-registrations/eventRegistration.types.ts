export type EventRegistration = {
  id: string;
  eventId: string;
  eventTitle?: string | null;
  userId: string;
  veteranId: string;
  veteranName: string;
  status: string;
  registeredAt: string;
};

export const REGISTRATION_STATUSES = [
  "registered",
  "attended",
  "cancelled",
] as const;
