import { useNavigate } from "react-router-dom";
import { UserShellLayout } from "@/features/user/_shared/shell/UserShellLayout";
import type {
  MediaCategory,
  UserSearchFilters,
} from "@/features/user/_shared/shell/userSidebar.types";

export function UserLayout() {
  const navigate = useNavigate();

  const onSearch = (filters: UserSearchFilters) => {
    const params = new URLSearchParams();
    if (filters.keyword.trim()) params.set("keyword", filters.keyword.trim());
    if (filters.periodId) params.set("periodId", filters.periodId);
    if (filters.tagId) params.set("tagId", filters.tagId);
    const qs = params.toString();
    navigate(qs ? `/user/history?${qs}` : "/user/history");
  };

  const onEventSelect = (_eventId: string, slug: string) => {
    navigate(`/history/${encodeURIComponent(slug)}`);
  };

  const onMediaCategorySelect = (category: MediaCategory) => {
    navigate(`/user/library?category=${category}`);
  };

  return (
    <UserShellLayout
      onSearch={onSearch}
      onEventSelect={onEventSelect}
      onMediaCategorySelect={onMediaCategorySelect}
    />
  );
}
