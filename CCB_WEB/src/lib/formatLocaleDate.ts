function localeTag(locale: string): string {
  return locale === "en" ? "en-US" : "vi-VN";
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
