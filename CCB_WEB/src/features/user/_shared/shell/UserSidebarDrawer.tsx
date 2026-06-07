import { UserSidebar } from "@/features/user/_shared/shell/UserSidebar";
import type {
  MediaCategory,
  UserSearchFilters,
} from "@/features/user/_shared/shell/userSidebar.types";
import { Sheet, SheetContent, SheetTitle } from "@/ui/sheet";

type UserSidebarDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSearch?: (filters: UserSearchFilters) => void;
  onEventSelect?: (eventId: string, slug: string) => void;
  onMediaCategorySelect?: (category: MediaCategory) => void;
};

export function UserSidebarDrawer({
  open,
  onOpenChange,
  onSearch,
  onEventSelect,
  onMediaCategorySelect,
}: UserSidebarDrawerProps) {
  const handleNavigate = () => onOpenChange(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[288px] max-w-[288px] gap-0 border-none bg-transparent p-0 shadow-none [&>button]:text-brand-cream [&>button]:opacity-80 [&>button]:hover:opacity-100"
      >
        <SheetTitle className="sr-only">User sidebar</SheetTitle>
        <UserSidebar
          onSearch={(filters) => {
            onSearch?.(filters);
            handleNavigate();
          }}
          onEventSelect={(eventId, slug) => {
            onEventSelect?.(eventId, slug);
            handleNavigate();
          }}
          onMediaCategorySelect={(category) => {
            onMediaCategorySelect?.(category);
            handleNavigate();
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
