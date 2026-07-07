const VIEW_STORAGE_PREFIX = "ccb-view:";

export function viewSessionKey(entity: string, slug: string) {
  return `${VIEW_STORAGE_PREFIX}${entity}:${slug}`;
}

/** Record a page view once per browser tab session (avoids StrictMode double-mount). */
export async function recordViewOnce(
  storageKey: string,
  record: () => Promise<number>
): Promise<number | null> {
  if (sessionStorage.getItem(storageKey)) return null;

  sessionStorage.setItem(storageKey, "1");
  try {
    return await record();
  } catch (error) {
    sessionStorage.removeItem(storageKey);
    throw error;
  }
}
