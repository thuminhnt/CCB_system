import { useEffect, useState } from "react";
import { getStoredUser, hasRole } from "@/lib/authStorage";
import { useI18n } from "@/i18n/I18nProvider";
import { fetchVeteranMemories } from "@/features/public/veterans/veteranMemoryService";
import type { VeteranMemoryAlbum } from "@/features/public/veterans/veteranMemory.types";
import { VeteranMemoriesHighlights } from "@/features/public/veterans/VeteranMemoriesHighlights";
import { VeteranMemoryLightbox } from "@/features/public/veterans/VeteranMemoryLightbox";

type VeteranMemoriesSectionProps = {
  veteranId: string;
  veteranName: string;
  veteranUserId?: string | null;
  onReady?: () => void;
};

export function VeteranMemoriesSection({
  veteranId,
  veteranName,
  veteranUserId,
  onReady,
}: VeteranMemoriesSectionProps) {
  const { t } = useI18n();
  const [albums, setAlbums] = useState<VeteranMemoryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeAlbum, setActiveAlbum] = useState<VeteranMemoryAlbum | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const currentUser = getStoredUser();
  const isOwner =
    hasRole("veteran") &&
    !!currentUser?.id &&
    !!veteranUserId &&
    currentUser.id === veteranUserId;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchVeteranMemories(veteranId)
      .then((data) => {
        if (!cancelled) setAlbums(data.filter((a) => a.photoCount > 0));
      })
      .catch(() => {
        if (!cancelled) setAlbums([]);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
          onReady?.();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [veteranId]);

  function openPhoto(album: VeteranMemoryAlbum) {
    setActiveAlbum(album);
    setActivePhotoIndex(0);
    setLightboxOpen(true);
  }

  if (loading) return null;

  return (
    <section className="uc-veteran-profile__block uc-veteran-memories-section" data-reveal>
      <VeteranMemoriesHighlights
        albums={albums}
        loading={false}
        onAlbumClick={openPhoto}
        emptyMessage={t("public.veterans.memories.empty_public")}
        emptyOwnerHint={
          isOwner ? t("public.veterans.memories.empty_public_owner_hint") : undefined
        }
        profileLink={isOwner ? "/profile#veteran-memories" : undefined}
      />

      {activeAlbum ? (
        <VeteranMemoryLightbox
          open={lightboxOpen}
          onOpenChange={setLightboxOpen}
          photos={activeAlbum.photos}
          activeIndex={activePhotoIndex}
          onActiveIndexChange={setActivePhotoIndex}
          veteranName={veteranName}
          albumTitle={activeAlbum.title}
        />
      ) : null}
    </section>
  );
}
