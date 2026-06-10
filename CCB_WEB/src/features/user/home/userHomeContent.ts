import { LANDING_IMAGES } from "@/features/public/landing/landingContent";

export const USER_HOME_IMAGES = {
  hero: "/user-home/solider.png",
  bodoi: "/user-home/bodoi.jpg",
  militaryPanels: "/user-home/military-panels.png",
  drumPattern: "/user-home/drum-pattern.png",
  eventFallbacks: [
    LANDING_IMAGES.eventAug,
    LANDING_IMAGES.eventSep,
    LANDING_IMAGES.eventOct,
  ],
  veteranFallbacks: [
    LANDING_IMAGES.veteran1,
    LANDING_IMAGES.veteran2,
    LANDING_IMAGES.veteran3,
  ],
} as const;

export const USER_HOME_FEATURE_KEYS = [
  "profile",
  "lookup",
  "events",
  "community",
  "map",
  "history",
] as const;

export type UserHomeFeatureKey = (typeof USER_HOME_FEATURE_KEYS)[number];

export const USER_HOME_FEATURE_ROUTES: Record<UserHomeFeatureKey, string> = {
  profile: "/profile",
  lookup: "/veterans",
  events: "/events",
  community: "/news",
  map: "/veterans?view=map",
  history: "/history",
};

export const VETERAN_HOME_FEATURE_ROUTES: Record<UserHomeFeatureKey, string> = {
  profile: "/profile",
  lookup: "/veterans",
  events: "/events",
  community: "/veteran/connections",
  map: "/veterans?view=map",
  history: "/history",
};

export function getHomeFeatureRoutes(
  forVeteran: boolean
): Record<UserHomeFeatureKey, string> {
  return forVeteran ? VETERAN_HOME_FEATURE_ROUTES : USER_HOME_FEATURE_ROUTES;
}

export const EVENT_TYPE_LABEL_KEYS: Record<string, string> = {
  meeting: "user_home.events.types.meeting",
  commemoration: "user_home.events.types.commemoration",
  conference: "user_home.events.types.conference",
  social: "user_home.events.types.social",
};

/** Năm thành lập Quân đội Nhân dân Việt Nam (22/12/1944). */
export const VPNA_FOUNDED_YEAR = 1944;
