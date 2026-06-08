import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardEmptyStateProps = {
  children: ReactNode;
  className?: string;
  /** Chiều cao tối thiểu để căn giữa theo chiều dọc. */
  minHeightClass?: string;
  /** Khung viền nét đứt — dùng cho vùng list/tab trống full width. */
  bordered?: boolean;
};

/** Empty state trong card hoặc slot list — luôn căn giữa. */
export function CardEmptyState({
  children,
  className,
  minHeightClass = "min-h-40",
  bordered = true,
}: CardEmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground",
        bordered && "rounded-lg border border-dashed",
        minHeightClass,
        className
      )}
    >
      {children}
    </div>
  );
}
