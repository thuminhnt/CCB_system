import { Images, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { useI18n } from "@/i18n/I18nProvider";
import type { VeteranMemoryAlbum } from "@/features/public/veterans/veteranMemory.types";
import { VeteranMemoryPhotoFrame } from "@/features/public/veterans/VeteranMemoryPhotoFrame";
import "./veteranMemoriesHighlight.css";

type VeteranMemoriesHighlightsProps = {
  albums: VeteranMemoryAlbum[];
  title?: string;
  loading?: boolean;
  editable?: boolean;
  showAddTile?: boolean;
  emptyMessage?: string;
  emptyOwnerHint?: string;
  profileLink?: string;
  onAlbumClick?: (album: VeteranMemoryAlbum) => void;
  onAddClick?: () => void;
  onEditClick?: () => void;
};

export function VeteranMemoriesHighlights({
  albums,
  title,
  loading = false,
  editable = false,
  showAddTile = false,
  emptyMessage,
  emptyOwnerHint,
  profileLink,
  onAlbumClick,
  onAddClick,
  onEditClick,
}: VeteranMemoriesHighlightsProps) {
  const { t } = useI18n();
  const displayTitle = title ?? t("public.veterans.memories.highlight_title");
  const visibleAlbums = editable ? albums : albums.filter((a) => a.photoCount > 0);
  const hasStrip = visibleAlbums.length > 0 || showAddTile;

  return (
    <div className="vm-fb-card">
      <h2 className="vm-fb-card__title">{displayTitle}</h2>

      {loading ? (
        <p className="vm-fb-loading">{t("common.loading")}</p>
      ) : hasStrip ? (
        <div className="vm-fb-card__strip" role="list">
          {showAddTile ? (
            <button
              type="button"
              className="vm-fb-story vm-fb-story--add"
              onClick={onAddClick}
              aria-label={t("public.veterans.memories.add_album")}
            >
              <span className="vm-fb-story__thumb">
                <Plus className="size-7" strokeWidth={2} />
              </span>
              <span className="vm-fb-story__label">{t("public.veterans.memories.add_album")}</span>
            </button>
          ) : null}

          {visibleAlbums.map((album) => {
            const coverSrc = resolveMediaUrl(album.coverUrl);
            const extraPhotos = album.photoCount > 1 ? album.photoCount - 1 : 0;
            return (
              <button
                key={album.id}
                type="button"
                className="vm-fb-story"
                role="listitem"
                onClick={() => onAlbumClick?.(album)}
                aria-label={t("public.veterans.memories.open_album", { title: album.title })}
              >
                <span className="vm-fb-story__media">
                  <VeteranMemoryPhotoFrame src={coverSrc} variant="thumb">
                    <span className="vm-fb-story__placeholder">
                      <Images className="size-7" strokeWidth={1.5} />
                    </span>
                  </VeteranMemoryPhotoFrame>
                  {extraPhotos > 0 ? (
                    <span className="vm-fb-story__extra" aria-hidden>
                      {t("public.veterans.memories.extra_photos_badge", { count: extraPhotos })}
                    </span>
                  ) : null}
                </span>
                <span className="vm-fb-story__label">{album.title}</span>
              </button>
            );
          })}
        </div>
      ) : (
        <div>
          <p className="vm-fb-card__empty">
            {emptyMessage ?? t("public.veterans.memories.empty_public")}
          </p>
          {emptyOwnerHint ? (
            <p className="vm-fb-card__empty">{emptyOwnerHint}</p>
          ) : null}
          {profileLink ? (
            <Link to={profileLink} className="vm-fb-card__empty-link">
              {t("public.veterans.memories.go_to_profile")}
            </Link>
          ) : null}
        </div>
      )}

      {editable ? (
        <button type="button" className="vm-fb-card__edit-btn" onClick={onEditClick}>
          {t("public.veterans.memories.edit_memories")}
        </button>
      ) : null}
    </div>
  );
}
