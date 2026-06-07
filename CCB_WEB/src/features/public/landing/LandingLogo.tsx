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
            ? "border-brand-gold bg-brand-red"
            : "border-brand-gold bg-brand-red shadow-lg shadow-brand-red/30"
        )}
      >
        <Star className="size-7 fill-brand-gold text-brand-gold" strokeWidth={1.5} />
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            "text-base font-bold tracking-wide",
            isLight ? "text-brand-cream" : "text-brand-red-dark"
          )}
        >
          HỘI CỰU CHIẾN BINH
        </span>
        <span
          className={cn(
            "text-xs tracking-widest",
            isLight ? "text-brand-cream/80" : "text-brand-red-dark/70"
          )}
        >
          VIỆT NAM · EST. 1989
        </span>
      </div>
    </div>
  );
}
