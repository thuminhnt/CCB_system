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
    <footer id="lien-he" className="bg-[#3a1010] text-[#fdf6ec]">
      <div className="container-ccb grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-5">
          <LandingLogo variant="light" />
          <p className="text-sm leading-relaxed text-[#fdf6ec]/80">
            Cổng thông tin chính thức của cộng đồng Cựu chiến binh Việt Nam —
            gìn giữ ký ức, kết nối thế hệ.
          </p>
          <div className="flex gap-3">
            {[Facebook, Youtube, Mail].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex size-10 items-center justify-center rounded-full border border-[#fdf6ec]/20 text-[#fdf6ec]/80 transition-colors hover:border-[#f4d03f]/50 hover:text-[#f4d03f]"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h4 className="mb-5 text-base font-medium tracking-wide text-[#f4d03f]">
            LIÊN KẾT NHANH
          </h4>
          <ul className="space-y-3">
            {QUICK_LINKS.map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="text-sm text-[#fdf6ec]/80 transition-colors hover:text-[#fdf6ec]"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-5 text-base font-medium tracking-wide text-[#f4d03f]">
            DỊCH VỤ
          </h4>
          <ul className="space-y-3">
            {SERVICES.map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="text-sm text-[#fdf6ec]/80 transition-colors hover:text-[#fdf6ec]"
                >
                  {item}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-5">
          <h4 className="text-base font-medium tracking-wide text-[#f4d03f]">
            LIÊN HỆ
          </h4>
          <ul className="space-y-3 text-sm text-[#fdf6ec]/80">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[#c4302b]" />
              34 Lý Nam Đế, Hoàn Kiếm, Hà Nội
            </li>
            <li className="flex gap-3">
              <Phone className="size-4 shrink-0 text-[#c4302b]" />
              (+84) 24 3825 3789
            </li>
            <li className="flex gap-3">
              <Mail className="size-4 shrink-0 text-[#c4302b]" />
              lienhe@hoiccb.vn
            </li>
          </ul>
          <div className="rounded-xl border border-[#fdf6ec]/10 bg-[#fdf6ec]/5 p-4">
            <p className="text-xs text-[#f4d03f]">Đường dây nóng tri ân</p>
            <p className="text-base font-semibold text-[#fdf6ec]">1800 1080</p>
          </div>
        </div>
      </div>
      <div className="border-t border-[#fdf6ec]/10">
        <div className="container-ccb flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-[#fdf6ec]/80">
          <p>© 2026 Hội Cựu chiến binh Việt Nam. Bản quyền thuộc Hội.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#fdf6ec]">
              Điều khoản
            </a>
            <a href="#" className="hover:text-[#fdf6ec]">
              Bảo mật
            </a>
            <a href="#" className="hover:text-[#fdf6ec]">
              Sơ đồ trang
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
