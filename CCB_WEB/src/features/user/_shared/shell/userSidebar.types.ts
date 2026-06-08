export type MediaCategory = "articles" | "images" | "videos" | "documents";

export type UserSidebarFeaturedEvent = {
  id: string;
  title: string;
  year: number;
  slug: string;
};

export type UserSidebarPeriodChip = {
  id: string | null;
  label: string;
};

export type UserSidebarTagChip = {
  id: string | null;
  label: string;
};
