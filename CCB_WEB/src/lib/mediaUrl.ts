import { API_BASE_URL } from "@/config";

/** Turn API-relative paths (/uploads/...) into absolute URLs for <img src>. */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    const base = API_BASE_URL.replace(/\/$/, "");
    return `${base}${trimmed}`;
  }
  return trimmed;
}
