export type SearchItem = {
  type: string;
  id: string;
  title: string;
  subtitle?: string | null;
  slug?: string | null;
};

export type GlobalSearchResult = {
  veterans: SearchItem[];
  communityEvents: SearchItem[];
  historicalEvents: SearchItem[];
  articles: SearchItem[];
};
