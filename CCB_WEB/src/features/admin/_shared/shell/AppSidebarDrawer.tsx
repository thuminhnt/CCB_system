import { useI18n } from "@/i18n/I18nProvider";
import { AppSidebarNav } from "@/features/admin/_shared/shell/AppSidebarNav";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/ui/sheet";
import type { NavItem } from "@/features/admin/_shared/shell/types";

type AppSidebarDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: NavItem[];
  titleKey?: string;
};

export function AppSidebarDrawer({
  open,
  onOpenChange,
  items,
  titleKey = "app.title",
}: AppSidebarDrawerProps) {
  const { t } = useI18n();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="p-0">
        <SheetHeader className="border-b">
          <SheetTitle>{t(titleKey)}</SheetTitle>
        </SheetHeader>
        <AppSidebarNav
          items={items}
          onNavigate={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}
