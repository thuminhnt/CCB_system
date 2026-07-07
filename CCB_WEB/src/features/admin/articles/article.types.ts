export type Article = {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  slug: string;
  content?: string | null;
  imageUrl?: string | null;
  historicalEventId?: string | null;
  historicalEventTitle?: string | null;
  historicalEventSlug?: string | null;
  communityEventId?: string | null;
  communityEventTitle?: string | null;
  status: string;
  isFeatured: boolean;
  featuredOrder: number;
  excerpt?: string | null;
  viewCount: number;
  publishedAt?: string | null;
  tags: string[];
  createdAt: string;
  updatedAt?: string | null;
};

export const ARTICLE_STATUSES = ["draft", "scheduled", "published"] as const;
