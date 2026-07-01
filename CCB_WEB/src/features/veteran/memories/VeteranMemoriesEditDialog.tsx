import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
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
  const [editingAlbum, setEditingAlbum] = useState<VeteranMemoryAlbum | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [coverPhotoId, setCoverPhotoId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadTargetRef = useRef<"cover" | "album">("album");

  useEffect(() => {
    if (!open) {
      setView("list");
      setEditingAlbum(null);
      setDraftTitle("");
      setCoverPhotoId(null);
    }
  }, [open]);

  useEffect(() => {
    if (!editingAlbum) return;
    setDraftTitle(editingAlbum.title);
    setCoverPhotoId(editingAlbum.photos[0]?.id ?? null);
  }, [editingAlbum]);

  function openEdit(album: VeteranMemoryAlbum) {
    setEditingAlbum(album);
    setView("edit");
  }

  const autoCreateRef = useRef(false);

  useEffect(() => {
    if (!open) {
      autoCreateRef.current = false;
      return;
    }
    if (startWithNew) autoCreateRef.current = true;
  }, [open, startWithNew]);

  useEffect(() => {
    if (!editingAlbum) return;
    const fresh = albums.find((a) => a.id === editingAlbum.id);
    if (fresh) setEditingAlbum(fresh);
  }, [albums, editingAlbum?.id]);

  async function handleAddNew() {
    setCreating(true);
    try {
      const album = await createVeteranMemoryAlbum({
        veteranId,
        title: t("public.veterans.memories.new_album_default"),
        sortOrder: albums.length,
      });
      await onChanged();
      openEdit(album);
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.album_create_failed")));
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    if (!open || !autoCreateRef.current || creating) return;
    autoCreateRef.current = false;
    void handleAddNew();
  }, [open, creating]);

  function triggerUpload(target: "cover" | "album") {
    if (!editingAlbum) return;
    uploadTargetRef.current = target;
    fileInputRef.current?.click();
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editingAlbum) return;

    setUploading(true);
    try {
      const media = await uploadMediaFile(file, "veteran", veteranId);
      const photo = await createVeteranMemoryPhoto({
        albumId: editingAlbum.id,
        mediaFileId: media.id,
        sortOrder: editingAlbum.photoCount,
      });
      await onChanged();
      const updated = albums.find((a) => a.id === editingAlbum.id);
      if (updated) {
        setEditingAlbum(updated);
        if (uploadTargetRef.current === "cover" || updated.photos.length === 1) {
          setCoverPhotoId(photo.id);
          await setCoverPhoto(updated, photo.id);
        }
      }
      appToast.success(t("public.veterans.memories.photo_added"));
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.photo_add_failed")));
    } finally {
      setUploading(false);
    }
  }

  async function setCoverPhoto(album: VeteranMemoryAlbum, photoId: string) {
    const ordered = [...album.photos].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id)
    );
    const selectedIndex = ordered.findIndex((p) => p.id === photoId);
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
    await onChanged();
  }

  async function handleSelectCover(photoId: string) {
    if (!editingAlbum) return;
    setCoverPhotoId(photoId);
    try {
      await setCoverPhoto(editingAlbum, photoId);
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.cover_set_failed")));
    }
  }

  async function handleSaveAlbum() {
    if (!editingAlbum) return;
    const title = draftTitle.trim();
    if (!title) {
      appToast.error(t("public.veterans.memories.title_required"));
      return;
    }
    setSaving(true);
    try {
      await updateVeteranMemoryAlbum(editingAlbum.id, { title });
      await onChanged();
      appToast.success(t("public.veterans.memories.album_saved"));
      setView("list");
      setEditingAlbum(null);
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
      setView("list");
      setEditingAlbum(null);
    } catch (err) {
      appToast.error(formatApiError(err, t("public.veterans.memories.album_delete_failed")));
    } finally {
      setSaving(false);
    }
  }

  const coverSrc = editingAlbum
    ? resolveMediaUrl(
        editingAlbum.photos.find((p) => p.id === coverPhotoId)?.fileUrl ??
          editingAlbum.coverUrl
      )
    : null;

  const titleDirty =
    editingAlbum != null && draftTitle.trim() !== editingAlbum.title.trim();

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
                disabled={creating}
                onClick={() => void handleAddNew()}
              >
                {creating ? <Spinner data-icon="inline-start" /> : null}
                {t("public.veterans.memories.add_new")}
              </button>
            </>
          ) : (
            <>
              <header className="vm-fb-modal__header">
                <button
                  type="button"
                  className="vm-fb-modal__icon-btn vm-fb-modal__icon-btn--back"
                  onClick={() => {
                    setView("list");
                    setEditingAlbum(null);
                  }}
                  aria-label={t("public.veterans.memories.back_to_list")}
                >
                  <ArrowLeft className="size-5" />
                </button>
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
                    disabled={uploading}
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
                      {uploading ? (
                        <Spinner className="size-4" />
                      ) : (
                        <Camera className="size-4" strokeWidth={2} />
                      )}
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
                    disabled={uploading}
                    onClick={() => triggerUpload("album")}
                  >
                    <SquarePlus className="size-6" strokeWidth={1.75} />
                    {t("public.veterans.memories.add_more")}
                  </button>

                  {editingAlbum?.photos.map((photo, index) => {
                    const src = resolveMediaUrl(photo.fileUrl);
                    if (!src) return null;
                    const isCover = photo.id === coverPhotoId;
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        className={`vm-fb-edit-photo${isCover ? " vm-fb-edit-photo--cover" : ""}`}
                        onClick={() => {
                          if (isCover) {
                            onOpenPhoto(editingAlbum, index);
                          } else {
                            void handleSelectCover(photo.id);
                          }
                        }}
                        onDoubleClick={() => onOpenPhoto(editingAlbum, index)}
                      >
                        <VeteranMemoryPhotoFrame src={src} variant="edit" />
                        <span
                          className={`vm-fb-edit-photo__check${isCover ? "" : " vm-fb-edit-photo__check--empty"}`}
                        >
                          {isCover ? <Check className="size-3.5" strokeWidth={3} /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="vm-fb-modal__btn--danger"
                  disabled={saving}
                  onClick={() => void handleDeleteAlbum()}
                >
                  <Trash2 className="size-4" />
                  {t("public.veterans.memories.delete_collection")}
                </button>
              </div>

              <footer className="vm-fb-modal__footer">
                <button
                  type="button"
                  className="vm-fb-modal__btn vm-fb-modal__btn--secondary"
                  onClick={() => {
                    setView("list");
                    setEditingAlbum(null);
                  }}
                >
                  {t("common.cancel")}
                </button>
                <button
                  type="button"
                  className="vm-fb-modal__btn vm-fb-modal__btn--primary"
                  disabled={saving || !draftTitle.trim() || !titleDirty}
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
