import type { LucideIcon } from "lucide-react";
import { ArrowLeft } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { Link } from "react-router-dom";
import { EntityListCover } from "@/shared/media/EntityListCover";

type UserPortalDetailLayoutProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  meta?: ReactNode;
  tags?: ReactNode;
  backTo: string;
  backLabel: string;
  coverUrl?: string | null;
  coverFallbackIcon: LucideIcon;
  children: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null>;
};

/** Detail page — split hero (copy + half-width cover) + editorial body. */
export function UserPortalDetailLayout({
  eyebrow,
  title,
  description,
  meta,
  tags,
  backTo,
  backLabel,
  coverUrl,
  coverFallbackIcon,
  children,
  rootRef,
}: UserPortalDetailLayoutProps) {
  return (
    <div className="uc-portal uc-portal--detail" ref={rootRef}>
      <header className="uc-portal-detail-hero" data-reveal>
        <div className="uc-portal-detail-hero__copy">
          <Link to={backTo} className="uc-portal-detail-back">
            <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
            {backLabel}
          </Link>
          {eyebrow ? <p className="uc-portal__eyebrow">{eyebrow}</p> : null}
          <h1 className="uc-portal-detail-hero__title">{title}</h1>
          {description ? <p className="uc-portal-detail-hero__desc">{description}</p> : null}
          {meta ? <div className="uc-portal-detail-hero__meta">{meta}</div> : null}
          {tags ? <div className="uc-portal-detail-hero__tags">{tags}</div> : null}
        </div>
        <div className="uc-portal-detail-hero__media" aria-hidden={coverUrl ? undefined : true}>
          <EntityListCover
            coverUrl={coverUrl}
            fallbackIcon={coverFallbackIcon}
            className="uc-portal-split-cover"
            imageClassName="uc-portal-split-cover"
          />
        </div>
      </header>
      <div className="uc-portal__body uc-portal-detail-body">{children}</div>
    </div>
  );
}
