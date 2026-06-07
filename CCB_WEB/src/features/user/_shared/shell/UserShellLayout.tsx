import { useState } from "react";
import { Outlet } from "react-router-dom";
import { UserHeader } from "@/features/user/_shared/shell/UserHeader";
import { UserSidebar } from "@/features/user/_shared/shell/UserSidebar";
import { UserSidebarDrawer } from "@/features/user/_shared/shell/UserSidebarDrawer";
import { UserFooter } from "@/features/user/_shared/shell/UserFooter";
import type {
  MediaCategory,
  UserSearchFilters,
} from "@/features/user/_shared/shell/userSidebar.types";

export type UserShellLayoutProps = {
  onSearch?: (filters: UserSearchFilters) => void;
  onEventSelect?: (eventId: string, slug: string) => void;
  onMediaCategorySelect?: (category: MediaCategory) => void;
};

export function UserShellLayout({
  onSearch,
  onEventSelect,
  onMediaCategorySelect,
}: UserShellLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="flex h-svh overflow-hidden bg-background text-foreground">
      <div className="hidden h-svh shrink-0 md:block">
        <UserSidebar
          className="h-full"
          onSearch={onSearch}
          onEventSelect={onEventSelect}
          onMediaCategorySelect={onMediaCategorySelect}
        />
      </div>
      <UserSidebarDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSearch={onSearch}
        onEventSelect={onEventSelect}
        onMediaCategorySelect={onMediaCategorySelect}
      />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <UserHeader onMenuClick={() => setDrawerOpen(true)} />
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
        <UserFooter />
      </div>
    </div>
  );
}
