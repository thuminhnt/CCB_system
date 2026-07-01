import { Link, useLocation } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type UserBreadcrumb = {
  label: string;
  to?: string;
};

const SEGMENT_LABEL_KEYS: Record<string, string> = {
  news: "user_header.nav.news",
  posts: "user_header.nav.posts",
  events: "user_header.nav.events",
  veterans: "user_header.nav.lookup",
  map: "user_header.nav.map",
  search: "user_header.nav.search",
  history: "user_header.nav.history",
  library: "user_header.nav.library",
  user: "user_breadcrumb.section",
  hub: "user_hub.title",
  profile: "user_breadcrumb.profile",
  notifications: "notifications.label",
  connections: "user_connections.title",
  registrations: "user_breadcrumb.registrations",
  veteran: "user_breadcrumb.veteran_area",
  home: "user_header.nav.home",
};

function isOpaqueId(segment: string) {
  return /^[0-9a-f-]{36}$/i.test(segment);
}

function formatSlugSegment(segment: string) {
  return decodeURIComponent(segment).replace(/-/g, " ");
}

function buildUserBreadcrumbs(
  pathname: string,
  t: (key: string) => string
): UserBreadcrumb[] {
  const normalized = pathname.replace(/\/+$/, "") || "/";

  if (normalized === "/" || normalized === "/user/explore") {
    return [{ label: t("user_header.nav.home") }];
  }

  const crumbs: UserBreadcrumb[] = [
    { label: t("user_header.nav.home"), to: "/" },
  ];

  const parts = normalized.split("/").filter(Boolean);
  let path = "";

  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index];
    path += `/${part}`;
    const isLast = index === parts.length - 1;
    const labelKey = SEGMENT_LABEL_KEYS[part];

    let label: string;
    if (labelKey) {
      label = t(labelKey);
    } else if (isOpaqueId(part)) {
      label = t("user_breadcrumb.detail");
    } else {
      label = formatSlugSegment(part);
    }

    crumbs.push({
      label,
      to: isLast ? undefined : path,
    });
  }

  return crumbs;
}

export function UserBreadcrumbs() {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const crumbs = buildUserBreadcrumbs(pathname, t);

  return (
    <nav className="user-header__breadcrumbs" aria-label={t("user_breadcrumb.label")}>
      <ol className="user-header__breadcrumb-list">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <li key={`${crumb.label}-${index}`} className="user-header__breadcrumb-item">
              {index > 0 ? (
                <ChevronRight
                  className="user-header__breadcrumb-sep size-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              ) : null}
              {crumb.to && !isLast ? (
                <Link to={crumb.to} className="user-header__breadcrumb-link">
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className="user-header__breadcrumb-current"
                  aria-current={isLast ? "page" : undefined}
                >
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
