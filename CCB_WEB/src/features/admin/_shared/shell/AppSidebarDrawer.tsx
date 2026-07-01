import { useI18n } from "@/i18n/I18nProvider";
import { AppSidebarNav } from "@/features/admin/_shared/shell/AppSidebarNav";
import { AppSidebarSwitchLink } from "@/features/admin/_shared/shell/AppSidebarSwitchLink";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/ui/sheet";
import type { NavGroup, NavItem, NavSwitchLink } from "@/features/admin/_shared/shell/types";

type AppSidebarDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups?: NavGroup[];
  items?: NavItem[];
  titleKey?: string;
  switchLink?: NavSwitchLink;
};

export function AppSidebarDrawer({
  open,
  onOpenChange,
  groups,
  items,
  titleKey = "app.title",
  switchLink,
}: AppSidebarDrawerProps) {
  const { t } = useI18n();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="admin-drawer flex flex-col p-0">
        <SheetHeader className="shrink-0 border-b">
          <SheetTitle>{t(titleKey)}</SheetTitle>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <AppSidebarNav
            groups={groups}
            items={items}
            onNavigate={() => onOpenChange(false)}
          />
        </div>
        {switchLink ? (
          <div className="shrink-0 border-t p-3">
            <AppSidebarSwitchLink
              link={switchLink}
              onNavigate={() => onOpenChange(false)}
            />
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
