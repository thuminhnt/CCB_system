export const FIGURE_VETERAN_NONE = "__none__";

export type FigureForm = {
  name: string;
  biography: string;
  roleInEvent: string;
  veteranId: string;
};

export const emptyFigureForm: FigureForm = {
  name: "",
  biography: "",
  roleInEvent: "",
  veteranId: FIGURE_VETERAN_NONE,
};

export function figureFormToPayload(form: FigureForm) {
  return {
    name: form.name.trim(),
    biography: form.biography.trim() || null,
    roleInEvent: form.roleInEvent.trim() || null,
    veteranId: form.veteranId === FIGURE_VETERAN_NONE ? null : form.veteranId,
  };
}
