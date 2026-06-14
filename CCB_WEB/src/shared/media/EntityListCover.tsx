import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type EntityListCoverProps = {
  coverUrl?: string | null;
  fallbackIcon: LucideIcon;
  className?: string;
  imageClassName?: string;
};

export function EntityListCover({
  coverUrl,
  fallbackIcon: Icon,
  className,
  imageClassName,
}: EntityListCoverProps) {
  if (coverUrl) {
    return (
      <img
        src={coverUrl}
        alt=""
        loading="lazy"
        className={cn(
          "size-14 shrink-0 rounded-xl object-cover ring-1 ring-border",
          imageClassName,
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--uc-canvas-red)_10%,transparent)]",
        className
      )}
    >
      <Icon className="size-7 text-[var(--uc-canvas-red)]" />
    </div>
  );
}
