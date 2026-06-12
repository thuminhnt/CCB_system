import { CcbBrandLogoMark } from "@/shared/brand/CcbBrandLogoMark";
import { cn } from "@/lib/utils";

type LandingLogoProps = {
  variant?: "light" | "dark";
  className?: string;
};

export function LandingLogo({ variant = "dark", className }: LandingLogoProps) {
  const isLight = variant === "light";
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <CcbBrandLogoMark
        className={cn("size-12", !isLight && "shadow-lg shadow-brand-red/30")}
      />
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
