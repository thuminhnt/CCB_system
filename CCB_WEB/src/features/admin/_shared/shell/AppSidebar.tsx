import { useI18n } from "@/i18n/I18nProvider";
import { AppSidebarNav } from "@/features/admin/_shared/shell/AppSidebarNav";
import type { NavItem } from "@/features/admin/_shared/shell/types";

type AppSidebarProps = {
  items: NavItem[];
  titleKey?: string;
};

export function AppSidebar({ items, titleKey = "app.title" }: AppSidebarProps) {
  const { t } = useI18n();

  return (
    <aside className="hidden w-56 shrink-0 border-r bg-card md:flex md:flex-col">
      <div className="flex h-14 items-center border-b px-4 font-semibold">
        {t(titleKey)}
      </div>
      <AppSidebarNav items={items} />
    </aside>
  );
}
