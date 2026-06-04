import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type LandingLogoProps = {
  variant?: "light" | "dark";
  className?: string;
};

export function LandingLogo({ variant = "dark", className }: LandingLogoProps) {
  const isLight = variant === "light";
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-full border-[1.6px]",
          isLight
            ? "border-[#f4d03f] bg-[#c4302b]"
            : "border-[#f4d03f] bg-[#c4302b] shadow-lg shadow-[#c4302b]/30"
        )}
      >
        <Star className="size-7 fill-[#f4d03f] text-[#f4d03f]" strokeWidth={1.5} />
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            "text-base font-bold tracking-wide",
            isLight ? "text-[#fdf6ec]" : "text-[#8b1a1a]"
          )}
        >
          HỘI CỰU CHIẾN BINH
        </span>
        <span
          className={cn(
            "text-xs tracking-widest",
            isLight ? "text-[#fdf6ec]/80" : "text-[#8b1a1a]/70"
          )}
        >
          VIỆT NAM · EST. 1989
        </span>
      </div>
    </div>
  );
}
