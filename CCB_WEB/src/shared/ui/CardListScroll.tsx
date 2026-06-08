import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type CardListScrollProps = {
  children: ReactNode;
  className?: string;
  /** Giới hạn chiều cao vùng list — mặc định ~4–5 item. Bỏ qua khi `fill`. */
  maxHeightClass?: string;
  /** Chiếm phần còn lại của card/panel cha (`flex-1`) thay vì `max-h-*`. */
  fill?: boolean;
};

/** Vùng list trong card dashboard — scroll khi dữ liệu dài, không giãn cả page. */
export function CardListScroll({
  children,
  className,
  maxHeightClass = "max-h-72",
  fill = false,
}: CardListScrollProps) {
  return (
    <div
      className={cn(
        "min-h-0 overflow-y-auto overscroll-contain pr-1",
        fill ? "flex-1" : maxHeightClass,
        className
      )}
    >
      {children}
    </div>
  );
}
