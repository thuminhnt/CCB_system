import { cn } from "@/lib/utils";

export const CCB_BRAND_LOGO_SRC = "/brand/ccb-logo.png";

type CcbBrandLogoProps = {
  className?: string;
};

export function CcbBrandLogo({ className }: CcbBrandLogoProps) {
  return (
    <img
      src={CCB_BRAND_LOGO_SRC}
      alt=""
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
