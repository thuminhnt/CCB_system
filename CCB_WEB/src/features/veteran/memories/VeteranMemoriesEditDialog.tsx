import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  Images,
  Pencil,
  SquarePlus,
  Trash2,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
} from "@/ui/dialog";
import { Spinner } from "@/ui/spinner";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { uploadMediaFile } from "@/shared/media/mediaService";
import { useI18n } from "@/i18n/I18nProvider";
import {
  createVeteranMemoryAlbum,
  createVeteranMemoryPhoto,
  deleteVeteranMemoryAlbum,
  fetchVeteranMemories,
  updateVeteranMemoryAlbum,
  updateVeteranMemoryPhoto,
} from "@/features/public/veterans/veteranMemoryService";
import type { VeteranMemoryAlbum } from "@/features/public/veterans/veteranMemory.types";
import { VeteranMemoryPhotoFrame } from "@/features/public/veterans/VeteranMemoryPhotoFrame";
import "@/features/public/veterans/veteranMemoriesHighlight.css";

type VeteranMemoriesEditDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  veteranId: string;
  albums: VeteranMemoryAlbum[];
  onChanged: () => Promise<void>;
  onOpenPhoto: (album: VeteranMemoryAlbum, photoIndex: number) => void;
  startWithNew?: boolean;
};

type ModalView = "list" | "edit";

type DraftPhoto = {
  localId: string;
  file?: File;
  previewUrl: string;
  existingId?: string;
  sortOrder: number;
};

function revokeDraftUrls(photos: DraftPhoto[]) {
  for (const photo of photos) {
    if (photo.file) {
      URL.revokeObjectURL(photo.previewUrl);
    }
  }
}

function sortAlbumPhotos(album: VeteranMemoryAlbum) {
  return [...album.photos].sort(
    (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
  );
}

function albumToDraftPhotos(album: VeteranMemoryAlbum): DraftPhoto[] {
  return sortAlbumPhotos(album).map((photo, index) => ({
    localId: photo.id,
    existingId: photo.id,
    previewUrl: resolveMediaUrl(photo.fileUrl) ?? "",
    sortOrder: index,
  }));
}

export function VeteranMemoriesEditDialog({
  open,
  onOpenChange,
  veteranId,
  albums,
  onChanged,
  onOpenPhoto,
  startWithNew = false,
}: VeteranMemoriesEditDialogProps) {
  const { t } = useI18n();
  const [view, setView] = useState<ModalView>("list");
  const [isCreateMode, setIsCreateMode] = useState(false);
  const [editingAlbumId, setEditingAlbumId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftPhotos, setDraftPhotos] = useState<DraftPhoto[]>([]);
  const [coverLocalId, setCoverLocalId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<"cover" | "album">("album");
  const draftPhotosRef = useRef<DraftPhoto[]>([]);

  draftPhotosRef.current = draftPhotos;

  const editingAlbum = editingAlbumId
    ? albums.find((album) => album.id === editingAlbumId) ?? null
    : null;

  function resetDraftState() {
    revokeDraftUrls(draftPhotosRef.current);
    setView("list");
    setIsCreateMode(false);
    setEditingAlbumId(null);
    setDraftTitle("");
    setDraftPhotos([]);
    setCoverLocalId(null);
  }

  useEffect(() => {
    if (!open) {
      resetDraftState();
      return;
    }
    if (startWithNew) {
      openCreate();
    }
  }, [open, startWithNew]);

  function openCreate() {
    revokeDraftUrls(draftPhotosRef.current);
    setIsCreateMode(true);
    setEditingAlbumId(null);
    setDraftTitle(t("public.veterans.memories.new_album_default"));
    setDraftPhotos([]);
    setCoverLocalId(null);
    setView("edit");
  }

  function openEdit(album: VeteranMemoryAlbum) {
    revokeDraftUrls(draftPhotosRef.current);
    const photos = albumToDraftPhotos(album);
    setIsCreateMode(false);
    setEditingAlbumId(album.id);
    setDraftTitle(album.title);
    setDraftPhotos(photos);
    setCoverLocalId(photos[0]?.localId ?? null);
    setView("edit");
  }

  function triggerUpload(target: "cover" | "album") {
    uploadTargetRef.current = target;
    fileInputRef.current?.click();
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const localId = crypto.randomUUID();
    const previewUrl = URL.createObjectURL(file);
    const nextPhoto: DraftPhoto = {
      localId,
      file,
      previewUrl,
      sortOrder: draftPhotos.length,
    };

    setDraftPhotos((prev) => [...prev, nextPhoto]);
    if (uploadTargetRef.current === "cover" || draftPhotos.length === 0) {
      setCoverLocalId(localId);
    }
  }

  async function applyCoverOrder(albumId: string, coverPhotoId: string) {
    const freshAlbums = await fetchVeteranMemories(veteranId);
    const album = freshAlbums.find((item) => item.id === albumId);
    if (!album) return;

    const ordered = sortAlbumPhotos(album);
    const selectedIndex = ordered.findIndex((photo) => photo.id === coverPhotoId);
    if (selectedIndex < 0) return;

    const reordered = [
      ordered[selectedIndex],
      ...ordered.filter((_, index) => index !== selectedIndex),
    ];
    await Promise.all(
      reordered.map((photo, index) =>
        updateVeteranMemoryPhoto(photo.id, { sortOrder: index })
      )
    );
  }

  async function uploadDraftPhotos(
    albumId: string,
    photos: DraftPhoto[]
  ): Promise<Map<string, string>> {
    const localToPhotoId = new Map<string, string>();

    for (const photo of photos) {
      if (photo.existingId) {
        localToPhotoId.set(photo.localId, photo.existingId);
      }
    }

    for (const photo of photos) {
      if (!photo.file) continue;
      const media = await uploadMediaFile(photo.file, "veteran", veteranId);
      const created = await createVeteranMemoryPhoto({
        albumId,
        mediaFileId: media.id,
        sortOrder: photo.sortOrder,
      });
      localToPhotoId.set(photo.localId, created.id);
    }

    return localToPhotoId;
  }

  async function handleSaveAlbum() {
    const title = draftTitle.trim();
    if (!title) {
      appToast.error(t("public.veterans.memories.title_required"));
      return;
    }
    if (isCreateMode && draftPhotos.length === 0) {
      appToast.error(t("public.veterans.memories.photo_required"));
      return;
    }

    setSaving(true);
    try {
      let albumId = editingAlbumId;

      if (isCreateMode) {
        const album = await createVeteranMemoryAlbum({
          veteranId,
          title,
          sortOrder: albums.length,
        });
        albumId = album.id;

        const localToPhotoId = await uploadDraftPhotos(album.id, draftPhotos);
        const coverPhotoId = coverLocalId
          ? localToPhotoId.get(coverLocalId)
          : undefined;
        if (coverPhotoId) {
          await applyCoverOrder(album.id, coverPhotoId);
        }

        await onChanged();
        appToast.success(t("public.veterans.memories.album_created"));
      } else if (albumId && editingAlbum) {
        if (title !== editingAlbum.title.trim()) {
          await updateVeteranMemoryAlbum(albumId, { title });
        }

        const localToPhotoId = await uploadDraftPhotos(albumId, draftPhotos);
        await onChanged();

        const originalCoverId = sortAlbumPhotos(editingAlbum)[0]?.id ?? null;
        const nextCoverId = coverLocalId
          ? localToPhotoId.get(coverLocalId) ?? null
          : null;
        if (nextCoverId && nextCoverId !== originalCoverId) {
          await applyCoverOrder(albumId, nextCoverId);
          await onChanged();
        }

        appToast.success(t("public.veterans.memories.album_saved"));
      }

      revokeDraftUrls(draftPhotos);
      setDraftPhotos([]);
      setView("list");
      setIsCreateMode(false);
      setEditingAlbumId(null);
      setDraftTitle("");
      setCoverLocalId(null);
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.album_save_failed")));
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAlbum() {
    if (!editingAlbum) return;
    if (!window.confirm(t("public.veterans.memories.delete_album_confirm"))) return;
    setSaving(true);
    try {
      await deleteVeteranMemoryAlbum(editingAlbum.id);
      await onChanged();
      appToast.success(t("public.veterans.memories.album_deleted"));
      revokeDraftUrls(draftPhotos);
      setDraftPhotos([]);
      setView("list");
      setEditingAlbumId(null);
      setIsCreateMode(false);
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.album_delete_failed")));
    } finally {
      setSaving(false);
    }
  }

  function handleSelectCover(localId: string) {
    setCoverLocalId(localId);
  }

  function handleCancelEdit() {
    revokeDraftUrls(draftPhotos);
    setDraftPhotos([]);
    setView("list");
    setIsCreateMode(false);
    setEditingAlbumId(null);
    setDraftTitle("");
    setCoverLocalId(null);
  }

  const coverPhoto = draftPhotos.find((photo) => photo.localId === coverLocalId);
  const coverSrc = coverPhoto?.previewUrl ?? null;

  const originalCoverLocalId = editingAlbum
    ? sortAlbumPhotos(editingAlbum)[0]?.id ?? null
    : null;

  const hasNewPhotos = draftPhotos.some((photo) => photo.file != null);
  const titleDirty =
    isCreateMode || (editingAlbum != null && draftTitle.trim() !== editingAlbum.title.trim());
  const coverDirty = !isCreateMode && coverLocalId !== originalCoverLocalId;
  const isDirty = isCreateMode
    ? draftTitle.trim().length > 0 || draftPhotos.length > 0
    : titleDirty || hasNewPhotos || coverDirty;

  const canSave = isCreateMode
    ? draftTitle.trim().length > 0 && draftPhotos.length > 0
    : draftTitle.trim().length > 0 && isDirty;

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => void handleFileChange(e)}
      />

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent showCloseButton={false} className="vm-fb-modal">
          {view === "list" ? (
            <>
              <header className="vm-fb-modal__header">
                <h2 className="vm-fb-modal__title">
                  {t("public.veterans.memories.edit_section")}
                </h2>
                <button
                  type="button"
                  className="vm-fb-modal__icon-btn vm-fb-modal__icon-btn--close"
                  onClick={() => onOpenChange(false)}
                  aria-label={t("common.close")}
                >
                  <X className="size-5" />
                </button>
              </header>

              <div className="vm-fb-modal__body">
                {albums.length === 0 ? (
                  <p className="vm-fb-loading">{t("public.veterans.memories.empty_manage")}</p>
                ) : (
                  albums.map((album) => {
                    const thumbSrc = resolveMediaUrl(album.coverUrl);
                    return (
                      <div key={album.id} className="vm-fb-list-item" role="presentation">
                        <VeteranMemoryPhotoFrame
                          src={thumbSrc}
                          variant="edit"
                          className="vm-fb-list-item__frame"
                        >
                          <span className="vm-fb-story__placeholder">
                            <Images className="size-5" strokeWidth={1.5} />
                          </span>
                        </VeteranMemoryPhotoFrame>
                        <button
                          type="button"
                          className="vm-fb-list-item__body vm-fb-list-item__body-btn"
                          onClick={() => openEdit(album)}
                        >
                          <p className="vm-fb-list-item__name">{album.title}</p>
                          <p className="vm-fb-list-item__meta">
                            {t("public.veterans.memories.item_count", { count: album.photoCount })}
                          </p>
                        </button>
                        <button
                          type="button"
                          className="vm-fb-list-item__edit"
                          onClick={() => openEdit(album)}
                          aria-label={t("public.veterans.memories.edit_collection")}
                        >
                          <Pencil className="size-4" strokeWidth={2} />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>

              <button
                type="button"
                className="vm-fb-modal__btn--add"
                onClick={openCreate}
              >
                {t("public.veterans.memories.add_new")}
              </button>
            </>
          ) : (
            <>
              <header className="vm-fb-modal__header">
                <h2 className="vm-fb-modal__title">
                  {t("public.veterans.memories.edit_collection")}
                </h2>
                <button
                  type="button"
                  className="vm-fb-modal__icon-btn vm-fb-modal__icon-btn--close"
                  onClick={() => onOpenChange(false)}
                  aria-label={t("common.close")}
                >
                  <X className="size-5" />
                </button>
              </header>

              <div className="vm-fb-modal__body">
                <div className="vm-fb-edit-cover">
                  <button
                    type="button"
                    className="vm-fb-edit-cover__btn"
                    disabled={saving}
                    onClick={() => triggerUpload("cover")}
                  >
                    <VeteranMemoryPhotoFrame
                      src={coverSrc}
                      variant="edit"
                      className="vm-fb-edit-cover__frame"
                    >
                      <span className="vm-fb-edit-cover__placeholder">
                        <Images className="size-10" strokeWidth={1.25} />
                      </span>
                    </VeteranMemoryPhotoFrame>
                    <span className="vm-fb-edit-cover__camera">
                      <Camera className="size-4" strokeWidth={2} />
                    </span>
                  </button>
                </div>

                <div className="vm-fb-edit-title">
                  <label htmlFor="vm-fb-album-title">{t("public.veterans.memories.collection_title")}</label>
                  <input
                    id="vm-fb-album-title"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder={t("public.veterans.memories.new_album_placeholder")}
                  />
                </div>

                <div className="vm-fb-edit-photos">
                  <button
                    type="button"
                    className="vm-fb-edit-photo vm-fb-edit-photo--add"
                    disabled={saving}
                    onClick={() => triggerUpload("album")}
                  >
                    <SquarePlus className="size-6" strokeWidth={1.75} />
                    {t("public.veterans.memories.add_more")}
                  </button>

                  {draftPhotos.map((photo) => {
                    if (!photo.previewUrl) return null;
                    const isCover = photo.localId === coverLocalId;
                    return (
                      <button
                        key={photo.localId}
                        type="button"
                        className={`vm-fb-edit-photo${isCover ? " vm-fb-edit-photo--cover" : ""}`}
                        onClick={() => {
                          if (isCover && editingAlbum && photo.existingId) {
                            const photoIndex = sortAlbumPhotos(editingAlbum).findIndex(
                              (item) => item.id === photo.existingId
                            );
                            if (photoIndex >= 0) {
                              onOpenPhoto(editingAlbum, photoIndex);
                            }
                          } else {
                            handleSelectCover(photo.localId);
                          }
                        }}
                        onDoubleClick={() => {
                          if (!editingAlbum || !photo.existingId) return;
                          const photoIndex = sortAlbumPhotos(editingAlbum).findIndex(
                            (item) => item.id === photo.existingId
                          );
                          if (photoIndex >= 0) {
                            onOpenPhoto(editingAlbum, photoIndex);
                          }
                        }}
                      >
                        <VeteranMemoryPhotoFrame src={photo.previewUrl} variant="edit" />
                        <span
                          className={`vm-fb-edit-photo__check${isCover ? "" : " vm-fb-edit-photo__check--empty"}`}
                        >
                          {isCover ? <Check className="size-3.5" strokeWidth={3} /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {!isCreateMode ? (
                  <button
                    type="button"
                    className="vm-fb-modal__btn--danger"
                    disabled={saving}
                    onClick={() => void handleDeleteAlbum()}
                  >
                    <Trash2 className="size-4" />
                    {t("public.veterans.memories.delete_collection")}
                  </button>
                ) : null}
              </div>

              <footer className="vm-fb-modal__footer">
                <button
                  type="button"
                  className="vm-fb-modal__btn vm-fb-modal__btn--secondary"
                  onClick={handleCancelEdit}
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  className="vm-fb-modal__btn vm-fb-modal__btn--primary"
                  disabled={saving || !canSave}
                  onClick={() => void handleSaveAlbum()}
                >
                  {saving ? <Spinner data-icon="inline-start" /> : null}
                  {t("common.save")}
                </button>
              </footer>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
