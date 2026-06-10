export const UNIT_NO_REGION = "__none__";

export type UnitForm = {
  name: string;
  code: string;
  description: string;
  regionId: string;
};

export const emptyUnitForm: UnitForm = {
  name: "",
  code: "",
  description: "",
  regionId: UNIT_NO_REGION,
};

export function unitFormToPayload(form: UnitForm) {
  return {
    name: form.name.trim(),
    code: form.code.trim() || null,
    description: form.description.trim() || null,
    regionId: form.regionId === UNIT_NO_REGION ? null : form.regionId,
  };
}
