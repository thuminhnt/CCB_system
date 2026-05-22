/** `datetime-local` input value from ISO string. */
export function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** ISO string from `datetime-local` input value. */
export function fromDatetimeLocalValue(value: string): string {
  return new Date(value).toISOString();
}

export function defaultFutureDatetimeLocal(daysAhead = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  d.setHours(9, 0, 0, 0);
  return toDatetimeLocalValue(d.toISOString());
}
