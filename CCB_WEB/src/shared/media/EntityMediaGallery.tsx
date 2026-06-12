import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import type { MediaFile } from "@/shared/media/media.types";

function isImageFile(file: MediaFile): boolean {
  return file.fileType.toLowerCase().includes("image");
}

export function pickEntityImageFiles(files: MediaFile[]): MediaFile[] {
  return files.filter(isImageFile);
}

type EntityMediaGalleryProps = {
  files: MediaFile[];
  variant?: "hero" | "grid";
  className?: string;
};

export function EntityMediaGallery({
  files,
  variant = "grid",
  className,
}: EntityMediaGalleryProps) {
  const images = pickEntityImageFiles(files);
  if (images.length === 0) return null;

  if (variant === "hero") {
    const cover = images[0];
    const src = resolveMediaUrl(cover.fileUrl);
    if (!src) return null;
    return (
      <div className={className}>
        <img
          src={src}
          alt=""
          loading="lazy"
          className="max-h-80 w-full rounded-2xl object-cover ring-1 ring-border"
        />
      </div>
    );
  }

  return (
    <div className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {images.map((file) => {
        const src = resolveMediaUrl(file.fileUrl);
        if (!src) return null;
        return (
          <img
            key={file.id}
            src={src}
            alt=""
            loading="lazy"
            className="aspect-video w-full rounded-xl object-cover ring-1 ring-border"
          />
        );
      })}
    </div>
  );
}
