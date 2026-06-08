export type UserFooterLink = {
  labelKey: string;
  to?: string;
  href?: string;
};

export const USER_FOOTER_QUICK_LINKS: UserFooterLink[] = [
  { labelKey: "user_footer.links.intro", to: "/" },
  { labelKey: "user_footer.links.community", to: "/#cong-dong" },
  { labelKey: "user_footer.links.activities", to: "/history" },
  { labelKey: "user_footer.links.lookup", to: "/history" },
  { labelKey: "user_footer.links.archives", to: "/library" },
  { labelKey: "user_footer.links.news", to: "/news" },
];

export const USER_FOOTER_SERVICES: UserFooterLink[] = [
  { labelKey: "user_footer.services.profile", to: "/profile" },
  { labelKey: "user_footer.services.events", to: "/history" },
  { labelKey: "user_footer.services.housing", href: "#" },
  { labelKey: "user_footer.services.library", to: "/library" },
  { labelKey: "user_footer.services.map", to: "/veterans?view=map" },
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
