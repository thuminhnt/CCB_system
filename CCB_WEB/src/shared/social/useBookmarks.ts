import { useCallback, useSyncExternalStore } from "react";

export type Bookmark = {
  /** Loại nội dung: history | news | event ... */
  type: string;
  /** ID/slug của nội dung. */
  id: string;
  title: string;
  /** Đường dẫn nội bộ để mở lại. */
  path: string;
  savedAt: string;
  /**
   * Metadata phụ để lọc trong trang "Đã lưu" (trạng thái, đơn vị, khu vực,
   * giai đoạn, tháng...). Tùy theo loại nội dung. Mục lưu cũ có thể không có.
   */
  meta?: Record<string, string>;
};

const STORAGE_KEY = "ccb.bookmarks";
const EVENT = "ccb-bookmarks-changed";

function read(): Bookmark[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Bookmark[]) : [];
  } catch {
    return [];
  }
}

function write(list: Bookmark[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable — ignore */
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

function subscribe(callback: () => void) {
  const handler = () => callback();
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

let cache: Bookmark[] = read();
function getSnapshot(): Bookmark[] {
  const next = read();
  if (
    next.length !== cache.length ||
    next.some((b, i) => b.id !== cache[i]?.id || b.type !== cache[i]?.type)
  ) {
    cache = next;
  }
  return cache;
}

export function useBookmarks() {
  const bookmarks = useSyncExternalStore(subscribe, getSnapshot, () => cache);

  const isBookmarked = useCallback(
    (type: string, id: string) =>
      bookmarks.some((b) => b.type === type && b.id === id),
    [bookmarks]
  );

  const toggle = useCallback((bookmark: Omit<Bookmark, "savedAt">): boolean => {
    const list = read();
    const idx = list.findIndex(
      (b) => b.type === bookmark.type && b.id === bookmark.id
    );
    if (idx >= 0) {
      list.splice(idx, 1);
      write(list);
      return false;
    }
    list.unshift({ ...bookmark, savedAt: new Date().toISOString() });
    write(list);
    return true;
  }, []);

  const remove = useCallback((type: string, id: string) => {
    write(read().filter((b) => !(b.type === type && b.id === id)));
  }, []);

  return { bookmarks, isBookmarked, toggle, remove };
}
