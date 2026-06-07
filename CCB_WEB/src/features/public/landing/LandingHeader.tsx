import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import { LandingLogo } from "./LandingLogo";
import { NAV_LINKS } from "./landingContent";

export function LandingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-brand-red/20 bg-brand-cream/95 backdrop-blur-md">
      <div className="bg-brand-red-dark px-6 py-1.5">
        <div className="container-ccb flex flex-wrap items-center justify-between gap-2 text-sm text-brand-cream">
          <span className="tracking-wide">
            CỔNG THÔNG TIN CỘNG ĐỒNG CỰU CHIẾN BINH VIỆT NAM
          </span>
          <span className="opacity-80">
            Đoàn kết — Trung thành — Gương mẫu
          </span>
        </div>
      </div>
      <div className="container-ccb flex h-20 items-center justify-between gap-4">
        <a href="#" className="shrink-0">
          <LandingLogo />
        </a>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-base text-brand-brown transition-colors hover:text-brand-red"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Tìm kiếm"
            className="flex size-10 items-center justify-center rounded-full border border-brand-red/30 text-brand-red-dark transition-colors hover:bg-brand-red/5"
          >
            <Search className="size-4" />
          </button>
          <Link
            to="/login"
            className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-medium text-brand-cream shadow-md shadow-brand-red/25 transition-colors hover:bg-brand-red-dark"
          >
            Đăng nhập
          </Link>
        </div>
      </div>
    </header>
  );
}
