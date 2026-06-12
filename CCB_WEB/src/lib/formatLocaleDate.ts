function localeTag(locale: string): string {
  return locale === "en" ? "en-US" : "vi-VN";
}

export function formatLocaleNumber(value: number, locale: string): string {
  return value.toLocaleString(localeTag(locale));
}

/** Day + month/year + full date string for event cards (user home). */
export function formatEventCardParts(isoDate: string, locale: string) {
  const date = new Date(isoDate);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  const monthYear = `${month}/${year}`;
  const full = date.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB");
  return { day, monthYear, full };
}

export function formatLocaleWeekdayDate(
  value: Date | string,
  locale: string
): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(localeTag(locale), {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

export function formatLocaleDateTime(
  iso: string,
  locale: string,
  options?: Intl.DateTimeFormatOptions
): string {
  return new Intl.DateTimeFormat(
    localeTag(locale),
    options ?? { dateStyle: "medium", timeStyle: "short" }
  ).format(new Date(iso));
}

export function formatLocaleDate(iso: string, locale: string): string {
  return formatLocaleDateTime(iso, locale, { dateStyle: "medium" });
}

export function formatLocaleDateTimeShort(iso: string, locale: string): string {
  return formatLocaleDateTime(iso, locale, {
    dateStyle: "short",
    timeStyle: "short",
  });
}
