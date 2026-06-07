function localeTag(locale: string): string {
  return locale === "en" ? "en-US" : "vi-VN";
}

type TranslateFn = (key: string, params?: Record<string, string | number>) => string;

export function formatFileSize(
  bytes: number,
  locale: string,
  t: TranslateFn
): string {
  if (bytes < 1024) {
    return t("common.file_size_b", { size: bytes });
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return t("common.file_size_kb", { size: kb.toFixed(1) });
  }
  const mb = kb / 1024;
  return t("common.file_size_mb", {
    size: mb.toLocaleString(localeTag(locale), { maximumFractionDigits: 1 }),
  });
}
