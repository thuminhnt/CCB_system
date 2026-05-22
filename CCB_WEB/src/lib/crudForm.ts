/** Helpers cho form CRUD — lỗi validation dưới từng field. */

export function patchFieldErrors<T extends string>(
  errors: Partial<Record<T, string>>,
  patch: Partial<Record<T, unknown>>
): Partial<Record<T, string>> {
  const next = { ...errors };
  for (const key of Object.keys(patch) as T[]) {
    delete next[key];
  }
  return next;
}

export function hasFieldErrors<T extends string>(
  errors: Partial<Record<T, string>>
): boolean {
  return Object.keys(errors).length > 0;
}
