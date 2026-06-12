export const NONE = "__none__";

export type ArticleForm = {
  title: string;
  content: string;
  imageUrl: string;
  historicalEventId: string;
  communityEventId: string;
  tagIds: string[];
};

export const emptyArticleForm: ArticleForm = {
  title: "",
  content: "",
  imageUrl: "",
  historicalEventId: NONE,
  communityEventId: NONE,
  tagIds: [],
};

export function toArticlePayload(form: ArticleForm) {
  return {
    title: form.title.trim(),
    content: form.content.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    historicalEventId:
      form.historicalEventId === NONE ? null : form.historicalEventId,
    communityEventId:
      form.communityEventId === NONE ? null : form.communityEventId,
    tagIds: form.tagIds.length > 0 ? form.tagIds : null,
  };
}
