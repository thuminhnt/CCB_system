import { UserSidebar } from "@/features/user/_shared/shell/UserSidebar";
import { Sheet, SheetContent, SheetTitle } from "@/ui/sheet";

type UserSidebarDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function UserSidebarDrawer({ open, onOpenChange }: UserSidebarDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-[288px] max-w-[288px] gap-0 border-none bg-transparent p-0 shadow-none [&>button]:text-brand-cream [&>button]:opacity-80 [&>button]:hover:opacity-100"
      >
        <SheetTitle className="sr-only">User sidebar</SheetTitle>
        <UserSidebar onNavigate={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}
