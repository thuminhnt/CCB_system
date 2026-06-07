export type UserSearchFilters = {
  keyword: string;
  periodId: string | null;
  tagId: string | null;
};

export type MediaCategory = "articles" | "images" | "videos" | "documents";

export type MediaCounts = {
  articles: number;
  images: number;
  videos: number;
  documents: number;
};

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
