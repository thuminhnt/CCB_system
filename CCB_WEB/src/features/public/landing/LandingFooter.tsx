import { Facebook, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { LandingLogo } from "./LandingLogo";

const QUICK_LINKS = [
  "Giới thiệu",
  "Cộng đồng",
  "Hoạt động",
  "Tra cứu CCB",
  "Tư liệu lịch sử",
  "Tin tức",
];

const SERVICES = [
  "Hồ sơ điện tử",
  "Đăng ký sự kiện",
  "Tặng nhà tình nghĩa",
  "Thư viện số",
  "Bản đồ cộng đồng",
  "Hỗ trợ pháp lý",
];

export function LandingFooter() {
  return (
    <footer id="lien-he" className="bg-brand-maroon text-brand-cream">
      <div className="container-ccb grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <LandingLogo variant="light" />
          <p className="text-sm leading-relaxed text-brand-cream/80">
            Cổng thông tin chính thức của cộng đồng Cựu chiến binh Việt Nam —
            gìn giữ ký ức, kết nối thế hệ.
          </p>
          <div className="flex gap-3">
            {[Facebook, Youtube, Mail].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex size-10 items-center justify-center rounded-full border border-brand-cream/20 text-brand-cream/80 transition-colors hover:border-brand-gold/50 hover:text-brand-gold"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="mb-5 text-base font-medium tracking-wide text-brand-gold">
            LIÊN KẾT NHANH
          </h4>
          <ul className="space-y-3">
            {QUICK_LINKS.map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="text-sm text-brand-cream/80 transition-colors hover:text-brand-cream"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-5 text-base font-medium tracking-wide text-brand-gold">
            DỊCH VỤ
          </h4>
          <ul className="space-y-3">
            {SERVICES.map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="text-sm text-brand-cream/80 transition-colors hover:text-brand-cream"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-5">
          <h4 className="text-base font-medium tracking-wide text-brand-gold">
            LIÊN HỆ
          </h4>
          <ul className="space-y-3 text-sm text-brand-cream/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-red" />
              34 Lý Nam Đế, Hoàn Kiếm, Hà Nội
            </li>
            <li className="flex gap-3">
              <Phone className="size-4 shrink-0 text-brand-red" />
              (+84) 24 3825 3789
            </li>
            <li className="flex gap-3">
              <Mail className="size-4 shrink-0 text-brand-red" />
              lienhe@hoiccb.vn
            </li>
          </ul>
          <div className="rounded-xl border border-brand-cream/10 bg-brand-cream/5 p-4">
            <p className="text-xs text-brand-gold">Đường dây nóng tri ân</p>
            <p className="text-base font-semibold text-brand-cream">1800 1080</p>
          </div>
        </div>
      </div>
      <div className="border-t border-brand-cream/10">
        <div className="container-ccb flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-brand-cream/80">
          <p>© 2026 Hội Cựu chiến binh Việt Nam. Bản quyền thuộc Hội.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-brand-cream">
              Điều khoản
            </a>
            <a href="#" className="hover:text-brand-cream">
              Bảo mật
            </a>
            <a href="#" className="hover:text-brand-cream">
              Sơ đồ trang
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
