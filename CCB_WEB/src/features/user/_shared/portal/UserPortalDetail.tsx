import type { LucideIcon } from "lucide-react";
import type { ReactNode, RefObject } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import "./userPortalDetail.css";

type UserPortalDetailRootProps = {
  children: ReactNode;
  rootRef?: RefObject<HTMLDivElement | null>;
};

export function UserPortalDetailRoot({ children, rootRef }: UserPortalDetailRootProps) {
  return (
    <div className="uc-detail" ref={rootRef}>
      {children}
    </div>
  );
}

type UserPortalDetailHeroProps = {
  backTo: string;
  backLabel: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  coverUrl?: string | null;
  fallbackIcon?: LucideIcon;
  meta?: ReactNode;
  tags?: string[];
  /** Shorter hero for list-style entities (community events) */
  size?: "default" | "compact";
};

export function UserPortalDetailHero({
  backTo,
  backLabel,
  eyebrow,
  title,
  lead,
  coverUrl,
  fallbackIcon: FallbackIcon,
  meta,
  tags,
  size = "default",
}: UserPortalDetailHeroProps) {
  const hasCover = Boolean(coverUrl);

  return (
    <header
      className={cn(
        "uc-detail-hero",
        size === "compact" && "uc-detail-hero--compact",
        hasCover && "uc-detail-hero--cover",
        !hasCover && !FallbackIcon && "uc-detail-hero--no-media"
      )}
      data-reveal
    >
      {hasCover ? (
        <div className="uc-detail-hero__bg" aria-hidden="true">
          <img src={coverUrl ?? undefined} alt="" loading="eager" />
        </div>
      ) : FallbackIcon ? (
        <div className="uc-detail-hero__bg uc-detail-hero__bg--fallback" aria-hidden="true">
          <FallbackIcon className="size-20" strokeWidth={1.1} />
        </div>
      ) : null}
      {hasCover || FallbackIcon ? <div className="uc-detail-hero__scrim" aria-hidden="true" /> : null}
      <Link to={backTo} className="uc-detail-back uc-detail-back--hero">
        <ArrowLeft className="size-3.5" strokeWidth={1.75} />
        {backLabel}
      </Link>
      <div className="uc-detail-hero__inner">
        <div className="uc-detail-hero__copy">
          {eyebrow ? <p className="uc-detail-hero__eyebrow">{eyebrow}</p> : null}
          <h1 className="uc-detail-hero__title">{title}</h1>
          {lead ? <p className="uc-detail-hero__lead">{lead}</p> : null}
          {meta ? <ul className="uc-detail-hero__meta">{meta}</ul> : null}
          {tags && tags.length > 0 ? (
            <div className="uc-detail-hero__tags">
              {tags.map((tag) => (
                <span key={tag} className="uc-detail-hero__tag">
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

type UserPortalDetailHeroMetaItemProps = {
  icon?: LucideIcon;
  children: ReactNode;
};

export function UserPortalDetailHeroMetaItem({
  icon: Icon,
  children,
}: UserPortalDetailHeroMetaItemProps) {
  return (
    <li className="uc-detail-hero__meta-item">
      {Icon ? <Icon className="size-3.5 shrink-0" strokeWidth={1.75} /> : null}
      {children}
    </li>
  );
}

type UserPortalDetailBodyProps = {
  main: ReactNode;
  aside?: ReactNode;
};

export function UserPortalDetailBody({ main, aside }: UserPortalDetailBodyProps) {
  return (
    <div className="uc-detail-body">
      <div className="uc-detail-main">{main}</div>
      {aside ? <aside className="uc-detail-aside">{aside}</aside> : null}
    </div>
  );
}

type UserPortalDetailPanelProps = {
  title: string;
  children: ReactNode;
  action?: ReactNode;
};

export function UserPortalDetailPanel({ title, children, action }: UserPortalDetailPanelProps) {
  return (
    <div className="uc-detail-panel" data-reveal>
      <div className="uc-detail-panel__head">
        <h2 className="uc-detail-panel__title">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

type UserPortalDetailSectionProps = {
  kicker?: string;
  title: string;
  children: ReactNode;
};

export function UserPortalDetailSection({
  kicker,
  title,
  children,
}: UserPortalDetailSectionProps) {
  return (
    <section className="uc-detail-section" data-reveal>
      {kicker ? <p className="uc-detail-section__kicker">{kicker}</p> : null}
      <h2 className="uc-detail-section__title">{title}</h2>
      {children}
    </section>
  );
}

export function UserPortalDetailProse({ children }: { children: ReactNode }) {
  return <div className="uc-detail-prose">{children}</div>;
}

type UserPortalDetailGalleryProps = {
  imageUrls: string[];
};

export function UserPortalDetailGallery({ imageUrls }: UserPortalDetailGalleryProps) {
  if (imageUrls.length === 0) return null;

  return (
    <div className="uc-detail-gallery" data-reveal>
      {imageUrls.map((url) => (
        <div key={url} className="uc-detail-gallery__item">
          <img src={url} alt="" loading="lazy" />
        </div>
      ))}
    </div>
  );
}

export type PortalRelatedCard = {
  id: string;
  to: string;
  title: string;
  meta?: string;
  coverUrl?: string | null;
  fallbackIcon?: LucideIcon;
};

type UserPortalDetailRelatedProps = {
  title: string;
  items: PortalRelatedCard[];
};

export function UserPortalDetailRelated({ title, items }: UserPortalDetailRelatedProps) {
  if (items.length === 0) return null;

  return (
    <section className="uc-detail-related" data-reveal>
      <div className="uc-detail-related__head">
        <h2 className="uc-detail-related__title">{title}</h2>
      </div>
      <div className="uc-detail-related__scroll">
        {items.map((item) => {
          const Icon = item.fallbackIcon;
          return (
            <Link key={item.id} to={item.to} className="uc-detail-related__card">
              <div className="uc-detail-related__card-copy">
                {item.meta ? (
                  <span className="uc-detail-related__card-meta">{item.meta}</span>
                ) : null}
                <p className="uc-detail-related__card-title">{item.title}</p>
              </div>
              <div className="uc-detail-related__card-media">
                {item.coverUrl ? (
                  <img src={item.coverUrl} alt="" loading="lazy" />
                ) : Icon ? (
                  <div className="uc-detail-related__card-media-fallback">
                    <Icon className="size-8" strokeWidth={1.5} />
                  </div>
                ) : null}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function UserPortalDetailEmpty({
  title,
  backTo,
  backLabel,
}: {
  title: string;
  backTo: string;
  backLabel: string;
}) {
  return (
    <div className="uc-detail-empty">
      <h1 className="uc-detail-empty__title">{title}</h1>
      <Link to={backTo} className="uc-detail-back">
        <ArrowLeft className="size-3.5" strokeWidth={1.75} />
        {backLabel}
      </Link>
    </div>
  );
}

export function pickHeroImageUrl(files: { fileUrl: string; fileType: string }[]): string | null {
  const image = files.find((f) => f.fileType.toLowerCase().includes("image"));
  if (!image) return null;
  return resolveMediaUrl(image.fileUrl);
}

export function pickGalleryImageUrls(
  files: { fileUrl: string; fileType: string }[],
  skipFirst = true
): string[] {
  const images = files.filter((f) => f.fileType.toLowerCase().includes("image"));
  const slice = skipFirst ? images.slice(1) : images;
  return slice
    .map((f) => resolveMediaUrl(f.fileUrl))
    .filter((url): url is string => Boolean(url));
}
