import { useCallback, useEffect, useState } from "react";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { useI18n } from "@/i18n/I18nProvider";
import { VeteranMemoriesHighlights } from "@/features/public/veterans/VeteranMemoriesHighlights";
import { VeteranMemoryLightbox } from "@/features/public/veterans/VeteranMemoryLightbox";
import { VeteranMemoriesEditDialog } from "@/features/veteran/memories/VeteranMemoriesEditDialog";
import {
  deleteVeteranMemoryPhoto,
  fetchVeteranMemories,
  updateVeteranMemoryPhoto,
} from "@/features/public/veterans/veteranMemoryService";
import type { VeteranMemoryAlbum } from "@/features/public/veterans/veteranMemory.types";

type VeteranMemoriesManagerProps = {
  veteranId: string;
  veteranName: string;
  embedded?: boolean;
};

export function VeteranMemoriesManager({
  veteranId,
  veteranName,
  embedded = false,
}: VeteranMemoriesManagerProps) {
  const { t } = useI18n();
  const [albums, setAlbums] = useState<VeteranMemoryAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [startWithNew, setStartWithNew] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeAlbum, setActiveAlbum] = useState<VeteranMemoryAlbum | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [editingReflection, setEditingReflection] = useState("");
  const [savingReflection, setSavingReflection] = useState(false);

  const reload = useCallback(async () => {
    const data = await fetchVeteranMemories(veteranId);
    setAlbums(data);
    setActiveAlbum((prev) => {
      if (!prev) return prev;
      return data.find((a) => a.id === prev.id) ?? prev;
    });
  }, [veteranId]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void fetchVeteranMemories(veteranId)
      .then((data) => {
        if (!cancelled) setAlbums(data);
      })
      .catch(() => {
        if (!cancelled) setAlbums([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [veteranId]);

  useEffect(() => {
    if (!activeAlbum) return;
    const photo = activeAlbum.photos[activePhotoIndex];
    setEditingReflection(photo?.reflection ?? "");
  }, [activeAlbum, activePhotoIndex]);

  function openPhoto(album: VeteranMemoryAlbum, photoIndex = 0) {
    if (album.photos.length === 0) {
      setEditOpen(true);
      return;
    }
    setActiveAlbum(album);
    setActivePhotoIndex(photoIndex);
    setLightboxOpen(true);
  }

  async function handleSaveReflection() {
    const photo = activeAlbum?.photos[activePhotoIndex];
    if (!photo) return;
    setSavingReflection(true);
    try {
      await updateVeteranMemoryPhoto(photo.id, { reflection: editingReflection.trim() || null });
      await reload();
      appToast.success(t("public.veterans.memories.reflection_saved"));
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.reflection_save_failed")));
    } finally {
      setSavingReflection(false);
    }
  }

  async function handleDeletePhoto(photoId: string) {
    if (!window.confirm(t("public.veterans.memories.delete_photo_confirm"))) return;
    try {
      await deleteVeteranMemoryPhoto(photoId);
      setLightboxOpen(false);
      await reload();
      appToast.success(t("public.veterans.memories.photo_deleted"));
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.photo_delete_failed")));
    }
  }

  const content = (
    <>
      <VeteranMemoriesHighlights
        albums={albums}
        loading={loading}
        editable
        showAddTile={!loading}
        onAlbumClick={openPhoto}
        onAddClick={() => {
          setStartWithNew(true);
          setEditOpen(true);
        }}
        onEditClick={() => {
          setStartWithNew(false);
          setEditOpen(true);
        }}
      />

      <VeteranMemoriesEditDialog
        open={editOpen}
        onOpenChange={(open) => {
          setEditOpen(open);
          if (!open) setStartWithNew(false);
        }}
        veteranId={veteranId}
        albums={albums}
        onChanged={reload}
        startWithNew={startWithNew}
        onOpenPhoto={(album, index) => {
          setEditOpen(false);
          openPhoto(album, index);
        }}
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
          editable
          editingReflection={editingReflection}
          onEditingReflectionChange={setEditingReflection}
          onSaveReflection={() => void handleSaveReflection()}
          savingReflection={savingReflection}
          onDeletePhoto={() => void handleDeletePhoto(activeAlbum.photos[activePhotoIndex].id)}
        />
      ) : null}
    </>
  );

  if (embedded) {
    return (
      <div id="veteran-memories" className="vcb-profile__memories-block">
        {content}
      </div>
    );
  }

  return (
    <section className="vcb-profile__card vcb-profile__card--memories">
      {content}
    </section>
  );
}
