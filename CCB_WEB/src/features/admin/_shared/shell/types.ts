export type NavItem = {
  to: string;
  labelKey: string;
};

export type NavGroup = {
  labelKey: string;
  items: NavItem[];
};

/** Liên kết chuyển shell (vd. veteran → cổng user). */
export type NavSwitchLink = {
  to: string;
  labelKey: string;
};
