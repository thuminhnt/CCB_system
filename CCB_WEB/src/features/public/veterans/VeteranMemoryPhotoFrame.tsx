import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./veteranMemoriesHighlight.css";

type VeteranMemoryPhotoFrameProps = {
  src?: string | null;
  alt?: string;
  variant?: "thumb" | "lightbox" | "edit";
  className?: string;
  children?: ReactNode;
};

export function VeteranMemoryPhotoFrame({
  src,
  alt = "",
  variant = "thumb",
  className,
  children,
}: VeteranMemoryPhotoFrameProps) {
  return (
    <div className={cn("vm-memory-frame", `vm-memory-frame--${variant}`, className)}>
      {src ? (
        <img src={src} alt={alt} className="vm-memory-frame__img" loading="lazy" />
      ) : (
        children
      )}
    </div>
  );
}
