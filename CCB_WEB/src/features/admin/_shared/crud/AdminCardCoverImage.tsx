import { ImageIcon } from "lucide-react";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";

type AdminCardCoverImageProps = {
  url?: string | null;
  alt?: string;
  className?: string;
};

export function AdminCardCoverImage({ url, alt = "", className }: AdminCardCoverImageProps) {
  const src = resolveMediaUrl(url);

  if (!src) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-muted-foreground",
          className ?? "size-16"
        )}
        aria-hidden
      >
        <ImageIcon className="size-5" strokeWidth={1.25} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn("shrink-0 rounded-lg border object-cover", className ?? "size-16")}
    />
  );
}
