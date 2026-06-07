export type UserFooterLink = {
  labelKey: string;
  to?: string;
  href?: string;
};

export const USER_FOOTER_QUICK_LINKS: UserFooterLink[] = [
  { labelKey: "user_footer.links.intro", to: "/" },
  { labelKey: "user_footer.links.community", to: "/user/explore" },
  { labelKey: "user_footer.links.activities", to: "/user/history" },
  { labelKey: "user_footer.links.lookup", to: "/user/explore" },
  { labelKey: "user_footer.links.archives", to: "/user/library" },
  { labelKey: "user_footer.links.news", to: "/user/explore" },
];

export const USER_FOOTER_SERVICES: UserFooterLink[] = [
  { labelKey: "user_footer.services.profile", to: "/admin/profile" },
  { labelKey: "user_footer.services.events", to: "/user/history" },
  { labelKey: "user_footer.services.housing", href: "#" },
  { labelKey: "user_footer.services.library", to: "/user/library" },
  { labelKey: "user_footer.services.map", to: "/user/explore" },
  { labelKey: "user_footer.services.legal", href: "#" },
];

export const USER_FOOTER_LEGAL_LINKS: UserFooterLink[] = [
  { labelKey: "user_footer.legal.terms", href: "#" },
  { labelKey: "user_footer.legal.privacy", href: "#" },
  { labelKey: "user_footer.legal.sitemap", href: "#" },
];

export const USER_FOOTER_SOCIAL = [
  { labelKey: "user_footer.social.facebook", href: "#", icon: "facebook" as const },
  { labelKey: "user_footer.social.youtube", href: "#", icon: "youtube" as const },
  { labelKey: "user_footer.social.email", href: "mailto:lienhe@hoiccb.vn", icon: "email" as const },
];
