export const NONE = "__none__";

export type HistoricalEventForm = {
  title: string;
  overview: string;
  historicalContext: string;
  keyDevelopments: string;
  imageUrl: string;
  yearStart: string;
  yearEnd: string;
  periodId: string;
  regionId: string;
  tagIds: string[];
};

export const emptyHistoricalEventForm: HistoricalEventForm = {
  title: "",
  overview: "",
  historicalContext: "",
  keyDevelopments: "",
  imageUrl: "",
  yearStart: "",
  yearEnd: "",
  periodId: NONE,
  regionId: NONE,
  tagIds: [],
};

export function toHistoricalEventPayload(form: HistoricalEventForm) {
  return {
    title: form.title.trim(),
    overview: form.overview.trim() || null,
    historicalContext: form.historicalContext.trim() || null,
    keyDevelopments: form.keyDevelopments.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    yearStart: Number(form.yearStart),
    yearEnd: form.yearEnd.trim() ? Number(form.yearEnd) : null,
    periodId: form.periodId === NONE ? null : form.periodId,
    regionId: form.regionId === NONE ? null : form.regionId,
    tagIds: form.tagIds.length > 0 ? form.tagIds : null,
  };
}
