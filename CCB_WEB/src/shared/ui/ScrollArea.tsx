import type { HTMLAttributes, ReactNode, RefObject } from "react";
import { cn } from "@/lib/utils";
import "@/shared/ui/scrollbar.css";

type ScrollAreaProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  /** Hướng cuộn — mặc định dọc. */
  orientation?: "vertical" | "horizontal" | "both";
  scrollRef?: RefObject<HTMLDivElement | null>;
};

const ORIENTATION_CLASS: Record<NonNullable<ScrollAreaProps["orientation"]>, string> = {
  vertical: "overflow-y-auto overflow-x-hidden",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};

/** Vùng cuộn dùng chung với scrollbar đồng nhất giao diện CCB (class `ccb-scroll`). */
export function ScrollArea({
  children,
  className,
  orientation = "vertical",
  scrollRef,
  ...rest
}: ScrollAreaProps) {
  return (
    <div
      ref={scrollRef}
      className={cn("ccb-scroll min-h-0 overscroll-contain", ORIENTATION_CLASS[orientation], className)}
      {...rest}
    >
      {children}
    </div>
  );
}
