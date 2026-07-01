import { fromDatetimeLocalValue } from "@/lib/dateTimeForm";

export const NONE = "__none__";

export type CommunityEventForm = {
  title: string;
  description: string;
  eventType: string;
  location: string;
  regionId: string;
  eventDate: string;
  maxParticipants: string;
  registrationAudience: string;
  status: string;
};

export const emptyCommunityEventForm: CommunityEventForm = {
  title: "",
  description: "",
  eventType: "meeting",
  location: "",
  regionId: NONE,
  eventDate: "",
  maxParticipants: "",
  registrationAudience: "veteran_only",
  status: "upcoming",
};

export function toCreateCommunityEventPayload(form: CommunityEventForm) {
  return {
    title: form.title.trim(),
    description: form.description.trim() || null,
    eventType: form.eventType,
    location: form.location.trim() || null,
    regionId: form.regionId === NONE ? null : form.regionId,
    eventDate: fromDatetimeLocalValue(form.eventDate),
    maxParticipants: form.maxParticipants.trim()
      ? Number(form.maxParticipants)
      : null,
    registrationAudience: form.registrationAudience,
  };
}

export function toUpdateCommunityEventPayload(form: CommunityEventForm) {
  return {
    ...toCreateCommunityEventPayload(form),
    status: form.status,
  };
}
