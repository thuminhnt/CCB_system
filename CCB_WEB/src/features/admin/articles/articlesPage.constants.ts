export const NONE = "__none__";

export type ArticleForm = {
  title: string;
  content: string;
  excerpt: string;
  imageUrl: string;
  isFeatured: boolean;
  featuredOrder: string;
  historicalEventId: string;
  communityEventId: string;
  tagIds: string[];
};

export const emptyArticleForm: ArticleForm = {
  title: "",
  content: "",
  excerpt: "",
  imageUrl: "",
  isFeatured: false,
  featuredOrder: "0",
  historicalEventId: NONE,
  communityEventId: NONE,
  tagIds: [],
};

export function toArticlePayload(form: ArticleForm) {
  const featuredOrder = Number.parseInt(form.featuredOrder, 10);
  return {
    title: form.title.trim(),
    content: form.content.trim() || null,
    excerpt: form.excerpt.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    isFeatured: form.isFeatured,
    featuredOrder: Number.isFinite(featuredOrder) ? featuredOrder : 0,
    historicalEventId:
      form.historicalEventId === NONE ? null : form.historicalEventId,
    communityEventId:
      form.communityEventId === NONE ? null : form.communityEventId,
    tagIds: form.tagIds.length > 0 ? form.tagIds : null,
  };
}
