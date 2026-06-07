export type NavItem = {
  to: string;
  labelKey: string;
};

export type NavGroup = {
  labelKey: string;
  items: NavItem[];
};
