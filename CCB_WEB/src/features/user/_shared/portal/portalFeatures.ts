/** Liên kết chức năng portal — map route backend theo role (đọc + self-service). */

export type PortalFeature = {
  to: string;
  labelKey: string;
  descriptionKey: string;
};

export type PortalFeatureGroup = {
  groupKey: string;
  items: PortalFeature[];
};

export const USER_PORTAL_GROUPS: PortalFeatureGroup[] = [
  {
    groupKey: "portal.group.account",
    items: [
      {
        to: "/profile",
        labelKey: "portal.features.profile",
        descriptionKey: "portal.features.profile_desc",
      },
      {
        to: "/notifications",
        labelKey: "portal.features.notifications",
        descriptionKey: "portal.features.notifications_desc",
      },
    ],
  },
  {
    groupKey: "portal.group.history",
    items: [
      {
        to: "/",
        labelKey: "portal.features.home",
        descriptionKey: "portal.features.home_desc",
      },
      {
        to: "/history",
        labelKey: "portal.features.history",
        descriptionKey: "portal.features.history_desc",
      },
      {
        to: "/library",
        labelKey: "portal.features.library",
        descriptionKey: "portal.features.library_desc",
      },
      {
        to: "/search",
        labelKey: "portal.features.search",
        descriptionKey: "portal.features.search_desc",
      },
      {
        to: "/news",
        labelKey: "portal.features.news",
        descriptionKey: "portal.features.news_desc",
      },
      {
        to: "/posts",
        labelKey: "portal.features.posts",
        descriptionKey: "portal.features.posts_desc",
      },
    ],
  },
  {
    groupKey: "portal.group.community",
    items: [
      {
        to: "/events",
        labelKey: "portal.features.events",
        descriptionKey: "portal.features.events_read_desc",
      },
      {
        to: "/veterans",
        labelKey: "portal.features.lookup",
        descriptionKey: "portal.features.lookup_desc",
      },
    ],
  },
];

export const VETERAN_PORTAL_GROUPS: PortalFeatureGroup[] = [
  {
    groupKey: "portal.group.ccb",
    items: [
      {
        to: "/profile",
        labelKey: "portal.features.veteran_profile",
        descriptionKey: "portal.features.veteran_profile_desc",
      },
      {
        to: "/veteran/registrations",
        labelKey: "portal.features.registrations",
        descriptionKey: "portal.features.registrations_desc",
      },
      {
        to: "/veteran/connections",
        labelKey: "portal.features.connections",
        descriptionKey: "portal.features.connections_desc",
      },
    ],
  },
  {
    groupKey: "portal.group.discover",
    items: [
      {
        to: "/history",
        labelKey: "portal.features.history",
        descriptionKey: "portal.features.history_desc",
      },
      {
        to: "/library",
        labelKey: "portal.features.library",
        descriptionKey: "portal.features.library_desc",
      },
      {
        to: "/notifications",
        labelKey: "portal.features.notifications",
        descriptionKey: "portal.features.notifications_desc",
      },
      {
        to: "/search",
        labelKey: "portal.features.search",
        descriptionKey: "portal.features.search_desc",
      },
      {
        to: "/news",
        labelKey: "portal.features.news",
        descriptionKey: "portal.features.news_desc",
      },
      {
        to: "/posts",
        labelKey: "portal.features.posts",
        descriptionKey: "portal.features.posts_desc",
      },
      {
        to: "/events",
        labelKey: "portal.features.events",
        descriptionKey: "portal.features.events_register_desc",
      },
      {
        to: "/veterans",
        labelKey: "portal.features.lookup",
        descriptionKey: "portal.features.lookup_desc",
      },
    ],
  },
];
