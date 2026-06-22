import { NavLink } from "react-router-dom";
import { MessageSquare, Newspaper } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import "@/features/public/news/newsHub.css";

const TABS = [
  { to: "/news", labelKey: "public.news.tabs.news", icon: Newspaper, end: true },
  { to: "/news/posts", labelKey: "public.news.tabs.posts", icon: MessageSquare, end: false },
] as const;

export function NewsTabSwitcher() {
  const { t } = useI18n();

  return (
    <nav className="uc-news-hub__tabs" aria-label={t("public.news.tabs_label")}>
      <div className="uc-news-hub__tabs-inner">
        {TABS.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `uc-news-hub__tab${isActive ? " uc-news-hub__tab--active" : ""}`
            }
          >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden />
            <span>{t(labelKey)}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
