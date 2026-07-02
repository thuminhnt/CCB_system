export type SearchItem = {
  type: string;
  id: string;
  title: string;
  subtitle?: string | null;
  slug?: string | null;
  imageUrl?: string | null;
};

export type SearchSuggestResult = {
  items: SearchItem[];
};

export type GlobalSearchResult = {
  veterans: SearchItem[];
  communityEvents: SearchItem[];
  historicalEvents: SearchItem[];
  articles: SearchItem[];
};
