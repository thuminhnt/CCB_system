import { NavLink, Outlet } from "react-router-dom";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/admin/users", labelKey: "menu.users" },
  { to: "/admin/veterans", labelKey: "menu.veterans" },
  { to: "/admin/tags", labelKey: "menu.tags" },
  { to: "/admin/periods", labelKey: "menu.periods" },
  { to: "/admin/units", labelKey: "menu.units" },
  { to: "/admin/regions", labelKey: "menu.regions" },
  { to: "/admin/community-events", labelKey: "menu.community_events" },
  { to: "/admin/event-registrations", labelKey: "menu.event_registrations" },
  { to: "/admin/historical-events", labelKey: "menu.historical_events" },
  { to: "/admin/historical-figures", labelKey: "menu.historical_figures" },
  { to: "/admin/articles", labelKey: "menu.articles" },
  { to: "/admin/dashboard", labelKey: "menu.dashboard" },
];

export function AdminLayout() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-svh bg-background text-foreground">
      <aside className="hidden w-56 shrink-0 border-r bg-card md:flex md:flex-col">
        <div className="flex h-14 items-center border-b px-4 font-semibold">
          {t("app.title")}
        </div>
        <nav className="flex flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )
              }
            >
              {t(item.labelKey)}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-4 md:px-6">
          <span className="text-sm font-medium md:hidden">{t("app.title")}</span>
          <div className="ml-auto flex items-center gap-1">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
