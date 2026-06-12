import type { ReactNode } from "react";
import { StoryChapterText } from "@/features/user/story/StoryChapterText";
import type { StoryChapter } from "@/features/user/story/useStoryContent";

type StoryChapterSectionProps = {
  chapter: StoryChapter | undefined;
  titleId: string;
  sectionClassName: string;
  innerClassName?: string;
  visual?: ReactNode;
  quoteAlign?: "left";
  children?: ReactNode;
};

export function StoryChapterSection({
  chapter,
  titleId,
  sectionClassName,
  innerClassName,
  visual,
  quoteAlign,
  children,
}: StoryChapterSectionProps) {
  const innerClasses = innerClassName
    ? `stp__chapter-inner ${innerClassName}`
    : "stp__chapter-inner";

  return (
    <section className={sectionClassName} aria-labelledby={titleId}>
      <div className={innerClasses}>
        {visual ? <div className="stp__chapter-visual">{visual}</div> : null}
        <StoryChapterText chapter={chapter} titleId={titleId} quoteAlign={quoteAlign} />
        {children}
      </div>
    </section>
  );
}
