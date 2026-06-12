import type { StoryChapter } from "@/features/user/story/useStoryContent";

type StoryChapterTextProps = {
  chapter: StoryChapter | undefined;
  titleId: string;
  quoteAlign?: "left";
};

export function StoryChapterText({ chapter, titleId, quoteAlign }: StoryChapterTextProps) {
  if (!chapter) return null;

  return (
    <div className="stp__chapter-text">
      <p className="stp__chapter-eyebrow">{chapter.eyebrow}</p>
      <div className="stp__year-badge" data-year={chapter.year}>
        {chapter.year}
      </div>
      <h2 id={titleId} className="stp__chapter-title">
        {chapter.title}
      </h2>
      <p className="stp__chapter-subtitle">{chapter.subtitle}</p>
      <p className="stp__chapter-body">{chapter.body}</p>
      <blockquote
        className="stp__quote"
        style={quoteAlign === "left" ? { textAlign: "left" } : undefined}
      >
        <span className="stp__quote-mark" aria-hidden="true">
          &ldquo;
        </span>
        <p className="stp__quote-text">{chapter.quote}</p>
        <p className="stp__quote-author">{chapter.quoteAuthor}</p>
      </blockquote>
    </div>
  );
}
