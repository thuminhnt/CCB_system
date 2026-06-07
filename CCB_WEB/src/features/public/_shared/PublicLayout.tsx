import type { ReactNode } from "react";
import { LandingHeader } from "@/features/public/landing/LandingHeader";
import { LandingFooter } from "@/features/public/landing/LandingFooter";
import "@/features/public/landing/landing.css";
import "@/features/public/_shared/publicPages.css";

type PublicLayoutProps = {
  children: ReactNode;
};

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <div className="landing-page min-h-screen">
      <LandingHeader />
      <main>{children}</main>
      <LandingFooter />
    </div>
  );
}
