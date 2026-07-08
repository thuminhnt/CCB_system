import { resolveMediaUrl } from "@/lib/mediaUrl";

function normalizeMediaPath(url: string): string {
  return url.trim().replace(/\/+$/, "");
}

export function isSameMediaUrl(a?: string | null, b?: string | null): boolean {
  if (!a?.trim() || !b?.trim()) return false;
  const left = normalizeMediaPath(a);
  const right = normalizeMediaPath(b);
  if (left === right) return true;
  const resolvedLeft = resolveMediaUrl(left);
  const resolvedRight = resolveMediaUrl(right);
  return Boolean(resolvedLeft && resolvedRight && resolvedLeft === resolvedRight);
}

export function filterPostMediaFiles<T extends { fileUrl: string }>(
  files: T[],
  bankImageUrl?: string | null
): T[] {
  if (!bankImageUrl) return files;
  return files.filter((file) => !isSameMediaUrl(file.fileUrl, bankImageUrl));
}

export function filterPostImageUrls(
  urls: string[],
  bankImageUrl?: string | null
): string[] {
  if (!bankImageUrl) return urls;
  return urls.filter((url) => !isSameMediaUrl(url, bankImageUrl));
}

export function resolvePostCoverUrl(
  imageUrl: string | null | undefined,
  bankImageUrl?: string | null
): string | null {
  if (!imageUrl || isSameMediaUrl(imageUrl, bankImageUrl)) return null;
  return resolveMediaUrl(imageUrl);
}
