export const REGION_NO_PARENT = "__none__";

export const REGION_TYPES = ["province", "district", "battlefield"] as const;

export type RegionForm = {
  name: string;
  type: string;
  coordinates: string;
  parentId: string;
};

export const emptyRegionForm: RegionForm = {
  name: "",
  type: "province",
  coordinates: "",
  parentId: REGION_NO_PARENT,
};

export function regionFormToPayload(form: RegionForm) {
  return {
    name: form.name.trim(),
    type: form.type,
    coordinates: form.coordinates.trim() || null,
    parentId: form.parentId === REGION_NO_PARENT ? null : form.parentId,
  };
}
