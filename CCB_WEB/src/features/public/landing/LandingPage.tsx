import { Link } from "react-router-dom";
import {
  Archive,
  ArrowRight,
  Calendar,
  ChevronRight,
  Eye,
  FileText,
  Film,
  Image as ImageIcon,
  MapPin,
  Quote,
  Search,
  Users,
  UsersRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LandingHeader } from "./LandingHeader";
import { LandingFooter } from "./LandingFooter";
import {
  FEATURES,
  HISTORY_EVENTS,
  LANDING_IMAGES,
  STATS,
  TIMELINE_PERIODS,
  UPCOMING_EVENTS,
  VETERAN_QUOTES,
} from "./landingContent";
import "./landing.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm tracking-[0.3em] text-[#c4302b]">{children}</p>
  );
}

const FEATURE_ICONS = {
  id: Users,
  search: Search,
  calendar: Calendar,
  network: UsersRound,
  map: MapPin,
  history: Archive,
} as const;

const STAT_ICONS = {
  users: Users,
  calendar: Calendar,
  map: MapPin,
  archive: Archive,
} as const;

export function LandingPage() {
  const featuredHistory = HISTORY_EVENTS.find((e) => e.featured);
  const gridHistory = HISTORY_EVENTS.filter((e) => !e.featured);

  return (
    <div className="landing-page min-h-screen">
      <LandingHeader />

      {/* Hero */}
      <section className="bg-[#fdf6ec] py-16 lg:py-24">
        <div className="container-ccb grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#c4302b]/40 bg-[#c4302b]/5 px-4 py-1.5 text-sm text-[#8b1a1a]">
              <span className="size-2 rounded-full bg-[#c4302b]" />
              Kỷ niệm 80 năm thành lập QĐND Việt Nam
            </span>
            <h1 className="font-display text-4xl font-bold leading-tight text-[#8b1a1a] sm:text-5xl lg:text-[3.6rem] lg:leading-[1.1]">
              Gìn giữ ký ức,
              <br />
              kết nối thế hệ
              <br />
              người lính Cụ Hồ
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#3a2a1a]/80">
              Hệ thống quản lý thông tin và kết nối cộng đồng Cựu chiến binh
              Việt Nam — nơi lưu giữ lịch sử, tri ân đồng đội và lan tỏa giá
              trị anh hùng.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-[#c4302b] px-6 py-3.5 text-base font-medium text-[#fdf6ec] shadow-lg shadow-[#c4302b]/30 transition-colors hover:bg-[#8b1a1a]"
              >
                Tham gia cộng đồng
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#tra-cuu"
                className="inline-flex items-center rounded-full border-2 border-[#8b1a1a] px-6 py-3.5 text-base font-medium text-[#8b1a1a] transition-colors hover:bg-[#8b1a1a]/5"
              >
                Tra cứu cựu chiến binh
              </a>
            </div>
            <div className="flex flex-wrap gap-8 border-t border-[#8b1a1a]/15 pt-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-[#c4302b]/10">
                  <Users className="size-5 text-[#c4302b]" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#8b1a1a]">
                    2.4M+
                  </p>
                  <p className="text-xs uppercase tracking-wider text-[#3a2a1a]/60">
                    Hội viên
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-[#c4302b]/10">
                  <MapPin className="size-5 text-[#c4302b]" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-[#8b1a1a]">
                    63
                  </p>
                  <p className="text-xs uppercase tracking-wider text-[#3a2a1a]/60">
                    Tỉnh thành
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-2xl shadow-[#8b1a1a]/30">
              <img
                src={LANDING_IMAGES.hero}
                alt="Cựu chiến binh Việt Nam"
                className="aspect-[4/5] w-full object-cover grayscale"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-[#8b1a1a] py-16">
        <div className="container-ccb space-y-12">
          <div className="text-center">
            <p className="text-sm tracking-[0.35em] text-[#f4d03f]">
              — CON SỐ THỐNG KÊ —
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-[#fdf6ec]">
              Sức mạnh của khối đại đoàn kết
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => {
              const Icon = STAT_ICONS[stat.icon];
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#f4d03f]/20 bg-[#fdf6ec]/5 p-6"
                >
                  <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-[#f4d03f]/30 bg-[#f4d03f]/10">
                    <Icon className="size-5 text-[#f4d03f]" />
                  </div>
                  <p className="font-display text-3xl font-bold text-[#fdf6ec]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm text-[#fdf6ec]/90">{stat.label}</p>
                  <p className="mt-2 text-xs text-[#f4d03f]/70">{stat.hint}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section-pad bg-[#fdf6ec]">
        <div className="container-ccb space-y-12">
          <div className="max-w-2xl">
            <SectionLabel>— TÍNH NĂNG HỆ THỐNG —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-[#8b1a1a]">
              Mọi điều cần thiết để gìn giữ và lan tỏa giá trị
            </h2>
            <p className="mt-4 text-[#3a2a1a]/70">
              Hệ thống được thiết kế đa tầng, bảo mật, thân thiện với hội viên
              mọi lứa tuổi.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = FEATURE_ICONS[feature.icon];
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-[#c4302b]/15 bg-white p-7 shadow-sm"
                >
                  <div className="mb-5 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#c4302b] to-[#8b1a1a] shadow-md shadow-[#c4302b]/20">
                    <Icon className="size-6 text-[#f4d03f]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#8b1a1a]">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#3a2a1a]/70">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* History portal */}
      <section id="lich-su" className="section-pad bg-[#fdf6ec]">
        <div className="container-ccb space-y-10">
          <div className="mx-auto max-w-3xl text-center">
            <SectionLabel>— CỔNG LỊCH SỬ SỐ —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-[#8b1a1a] sm:text-5xl">
              Kho tư liệu các sự kiện lịch sử
              <br />
              1890 — 1975
            </h2>
            <p className="mt-4 text-[#3a2a1a]/70">
              Tra cứu, khám phá và lan tỏa những trang sử oanh liệt của dân tộc.
            </p>
          </div>

          <div
            id="tra-cuu"
            className="rounded-3xl border border-[#c4302b]/15 bg-white p-8 shadow-lg shadow-[#c4302b]/5"
          >
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#3a2a1a]/40" />
                <input
                  type="search"
                  placeholder="Tìm kiếm theo từ khóa, sự kiện, nhân vật..."
                  className="w-full rounded-full border border-[#c4302b]/20 bg-[#fdf6ec] py-3.5 pr-4 pl-12 text-base outline-none focus:border-[#c4302b]/50"
                />
              </div>
              <button
                type="button"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#c4302b] px-6 py-3.5 font-medium text-[#fdf6ec] shadow-md"
              >
                <Search className="size-4" />
                Tra cứu
              </button>
            </div>
            <div className="mt-6 space-y-4">
              <FilterRow
                label="Giai đoạn:"
                options={[
                  "Tất cả",
                  "1890–1930",
                  "1930–1945",
                  "1945–1954",
                  "1954–1975",
                  "Sau 1975",
                ]}
              />
              <FilterRow
                label="Loại sự kiện:"
                options={[
                  "Tất cả",
                  "Khởi nghĩa",
                  "Chiến dịch",
                  "Hội nghị",
                  "Sự kiện chính trị",
                ]}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[#3a2a1a]/70">
              Hiển thị 6 sự kiện lịch sử tiêu biểu
            </p>
            <div className="flex gap-2">
              {["Thẻ", "Dòng thời gian", "Bản đồ"].map((tab, i) => (
                <button
                  key={tab}
                  type="button"
                  className={cn(
                    "rounded-lg px-4 py-2 text-sm font-medium",
                    i === 0
                      ? "bg-[#8b1a1a] text-[#fdf6ec]"
                      : "text-[#3a2a1a]/60 hover:text-[#8b1a1a]"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {featuredHistory && (
              <article className="overflow-hidden rounded-2xl border border-[#c4302b]/15 bg-white lg:row-span-2">
                <img
                  src={featuredHistory.image}
                  alt=""
                  className="h-64 w-full object-cover lg:h-full lg:min-h-[280px]"
                />
                <div className="p-5">
                  <h3 className="font-display text-xl font-bold text-[#8b1a1a]">
                    {featuredHistory.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#3a2a1a]/75">
                    {featuredHistory.excerpt}
                  </p>
                  <TagRow tags={[...featuredHistory.tags]} />
                  <HistoryCardFooter materials={featuredHistory.materials} />
                </div>
              </article>
            )}
            {gridHistory.slice(0, 1).map((event) => (
              <article
                key={event.title}
                className="overflow-hidden rounded-2xl border border-[#c4302b]/15 bg-white lg:col-span-2"
              >
                <img
                  src={event.image}
                  alt=""
                  className="h-48 w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-[#8b1a1a]">
                    {event.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#3a2a1a]/75">
                    {event.excerpt}
                  </p>
                  <TagRow tags={[...event.tags]} />
                  <HistoryCardFooter materials={event.materials} />
                </div>
              </article>
            ))}
            {gridHistory.slice(1).map((event) => (
              <article
                key={event.title}
                className="overflow-hidden rounded-2xl border border-[#c4302b]/15 bg-white"
              >
                <img
                  src={event.image}
                  alt=""
                  className="h-48 w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="font-display text-lg font-bold text-[#8b1a1a]">
                    {event.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#3a2a1a]/75">
                    {event.excerpt}
                  </p>
                  <TagRow tags={[...event.tags]} />
                  <HistoryCardFooter materials={event.materials} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Event landing sample — Điện Biên Phủ */}
      <section className="section-pad bg-gradient-to-b from-[#fdf6ec] via-[#f5e6cc] to-[#fdf6ec]">
        <div className="container-ccb space-y-8">
          <p className="text-center text-sm tracking-[0.3em] text-[#c4302b]">
            — LANDING PAGE MẪU —
          </p>
          <div className="relative overflow-hidden rounded-3xl shadow-2xl shadow-[#8b1a1a]/30">
            <img
              src={LANDING_IMAGES.dienBienPhu}
              alt="Chiến dịch Điện Biên Phủ"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#3a1010]/95 via-[#3a1010]/70 to-[#3a1010]/30" />
            <div className="relative px-8 py-16 sm:px-12 lg:py-24">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#f4d03f]/40 bg-[#f4d03f]/20 px-4 py-1.5 text-sm text-[#f4d03f]">
                <span className="size-2 rounded-full bg-[#f4d03f]" />
                Sự kiện tiêu điểm · 1954
              </span>
              <h2 className="font-display mt-6 max-w-lg text-4xl font-bold leading-tight text-[#fdf6ec] sm:text-5xl">
                Chiến dịch
                <br />
                Điện Biên Phủ
              </h2>
              <p className="mt-4 max-w-xl text-[#fdf6ec]/85">
                &ldquo;Lừng lẫy năm châu, chấn động địa cầu&rdquo; — 56 ngày
                đêm quyết chiến quyết thắng.
              </p>
              <div className="mt-6 flex flex-wrap gap-6 text-sm text-[#fdf6ec]">
                <span className="flex items-center gap-2">
                  <Calendar className="size-4 text-[#f4d03f]" />
                  13/3 – 7/5/1954
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="size-4 text-[#f4d03f]" />
                  Mường Thanh, Điện Biên
                </span>
                <span className="flex items-center gap-2">
                  <Archive className="size-4 text-[#f4d03f]" />
                  318 tư liệu
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#c4302b]/15 bg-white px-4 py-2 shadow-sm">
            <nav className="flex flex-wrap justify-center gap-1">
              {[
                "Giới thiệu tổng quan",
                "Bối cảnh lịch sử",
                "Diễn biến chính",
                "Nhân vật tiêu biểu",
                "Tư liệu minh họa",
              ].map((tab) => (
                <a
                  key={tab}
                  href="#"
                  className="rounded-full px-4 py-2 text-sm text-[#3a2a1a] hover:bg-[#fdf6ec]"
                >
                  {tab}
                </a>
              ))}
            </nav>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 rounded-2xl border border-[#c4302b]/15 bg-white p-8 lg:col-span-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-[#c4302b] text-sm font-bold text-[#f4d03f]">
                  I
                </span>
                <h3 className="font-display text-2xl font-bold text-[#8b1a1a]">
                  Giới thiệu tổng quan
                </h3>
              </div>
              <p className="text-[#3a2a1a] leading-relaxed">
                Chiến dịch Điện Biên Phủ là trận quyết chiến chiến lược quyết
                định thắng lợi của cuộc kháng chiến chống thực dân Pháp.
              </p>
              <p className="text-[#3a2a1a] leading-relaxed">
                Chiến thắng Điện Biên Phủ đã trực tiếp dẫn tới việc ký Hiệp
                định Geneva, chấm dứt chiến tranh, lập lại hòa bình.
              </p>
            </div>
            <div className="rounded-2xl bg-[#8b1a1a] p-8 lg:col-span-2">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-[#f4d03f] text-sm font-bold text-[#8b1a1a]">
                  II
                </span>
                <h3 className="font-display text-2xl font-bold text-[#fdf6ec]">
                  Bối cảnh
                </h3>
              </div>
              <ul className="mt-6 space-y-4 text-sm text-[#fdf6ec]">
                {[
                  "Sau 8 năm kháng chiến, quân Pháp ngày càng sa lầy vào thế bị động.",
                  "Pháp xây dựng tập đoàn cứ điểm Điện Biên Phủ thành pháo đài vững chắc.",
                  "Bộ Chính trị quyết định mở chiến dịch quyết chiến quyết thắng.",
                  "Hơn 261.000 dân công cùng bộ đội chủ lực tham gia chiến dịch.",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-[#f4d03f]">★</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#c4302b] text-sm font-bold text-[#f4d03f]">
                III
              </span>
              <h3 className="font-display text-2xl font-bold text-[#8b1a1a]">
                Diễn biến chính
              </h3>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "1",
                  date: "13/3/1954",
                  title: "Đợt 1 — Tiến công Him Lam",
                  desc: "Quân ta nổ súng tiến công cứ điểm Him Lam, mở màn chiến dịch.",
                },
                {
                  step: "2",
                  date: "30/3 – 30/4/1954",
                  title: "Đợt 2 — Đánh chiếm khu Đông",
                  desc: "Tiến công các cứ điểm phía Đông, siết chặt vòng vây.",
                },
                {
                  step: "3",
                  date: "01/5 – 07/5/1954",
                  title: "Đợt 3 — Tổng công kích",
                  desc: "Tổng tiến công, bắt sống tướng De Castries, kết thúc chiến dịch.",
                },
              ].map((phase) => (
                <div
                  key={phase.step}
                  className="relative rounded-2xl border border-[#c4302b]/15 bg-white p-8 pt-10"
                >
                  <span className="absolute -top-5 left-8 flex size-12 items-center justify-center rounded-full bg-[#c4302b] font-display text-2xl font-bold text-[#f4d03f] shadow-lg">
                    {phase.step}
                  </span>
                  <p className="text-sm font-semibold tracking-wide text-[#c4302b]">
                    {phase.date}
                  </p>
                  <h4 className="font-display mt-2 text-lg font-bold text-[#8b1a1a]">
                    {phase.title}
                  </h4>
                  <p className="mt-2 text-sm text-[#3a2a1a]/75">{phase.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-[#c4302b] text-sm font-bold text-[#f4d03f]">
                IV
              </span>
              <h3 className="font-display text-2xl font-bold text-[#8b1a1a]">
                Nhân vật tiêu biểu
              </h3>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  name: "Đại tướng Võ Nguyên Giáp",
                  role: "Tổng Tư lệnh chiến dịch",
                  image: LANDING_IMAGES.figure1,
                },
                {
                  name: "Chủ tịch Hồ Chí Minh",
                  role: "Lãnh đạo tối cao",
                  image: LANDING_IMAGES.figure2,
                },
                {
                  name: "Anh hùng Phan Đình Giót",
                  role: "Lấy thân mình lấp lỗ châu mai",
                  image: LANDING_IMAGES.figure3,
                },
                {
                  name: "Anh hùng Tô Vĩnh Diện",
                  role: "Lấy thân chèn pháo",
                  image: LANDING_IMAGES.figure4,
                },
              ].map((person) => (
                <div
                  key={person.name}
                  className="group relative overflow-hidden rounded-2xl border-4 border-[#fdf6ec] shadow-lg"
                >
                  <img
                    src={person.image}
                    alt={person.name}
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#3a1010]/80 to-transparent" />
                  <div className="absolute right-0 bottom-0 left-0 p-4">
                    <p className="font-display font-bold text-[#fdf6ec]">
                      {person.name}
                    </p>
                    <p className="text-xs text-[#f4d03f]">{person.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Witnesses */}
      <section
        id="cong-dong"
        className="section-pad bg-gradient-to-br from-[#8b1a1a] to-[#3a1010] text-[#fdf6ec]"
      >
        <div className="container-ccb space-y-12">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm tracking-[0.3em] text-[#f4d03f]">
              — NHÂN CHỨNG SỐNG —
            </p>
            <h2 className="font-display mt-3 text-4xl font-bold">
              Nhân chứng sống — Cầu nối giữa
              <br />
              lịch sử và hiện tại
            </h2>
            <p className="mt-4 text-[#fdf6ec]/80">
              Mỗi sự kiện lịch sử được làm sống dậy qua hồi ức, tiếng nói và
              tư liệu của những người đã đi qua khói lửa.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              {
                quote:
                  '"Chúng tôi xông vào hầm chỉ huy. Tôi nhớ rõ De Castries đầu hàng."',
                name: "Đại tá Hoàng Đăng Vinh",
                role: "Chiến sĩ bắt sống tướng De Castries",
                meta: "Điện Biên Phủ · 1954",
                image: LANDING_IMAGES.witness1,
                materials: "24",
              },
              {
                quote:
                  '"Bom đạn không làm chúng tôi sợ. Chỉ sợ không kịp mang vũ khí lên tiền tuyến."',
                name: "Bà Nguyễn Thị Định (CCB Trường Sơn)",
                role: "Đoàn TNXP — Đường Hồ Chí Minh",
                meta: "1968 — 1973",
                image: LANDING_IMAGES.witness2,
                materials: "18",
              },
            ].map((w) => (
              <div
                key={w.name}
                className="rounded-2xl border border-[#f4d03f]/20 bg-[#fdf6ec]/5 p-8"
              >
                <Quote className="size-10 text-[#f4d03f]/40" />
                <p className="font-display mt-4 text-lg italic leading-relaxed">
                  {w.quote}
                </p>
                <div className="mt-6 flex items-center gap-4 border-t border-[#f4d03f]/20 pt-6">
                  <img
                    src={w.image}
                    alt=""
                    className="size-16 rounded-full border-2 border-[#f4d03f] object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-display font-bold text-[#f4d03f]">
                      {w.name}
                    </p>
                    <p className="text-xs text-[#fdf6ec]/80">{w.role}</p>
                    <p className="text-xs text-[#fdf6ec]/60">{w.meta}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-[#f4d03f]">
                      {w.materials}
                    </p>
                    <p className="text-xs text-[#fdf6ec]/60">tư liệu</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <CommunityActivitiesBlock />
        </div>
      </section>

      {/* Media library */}
      <section className="section-pad bg-[#fdf6ec]">
        <div className="container-ccb space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <SectionLabel>— THƯ VIỆN SỐ —</SectionLabel>
              <h2 className="font-display mt-3 text-4xl font-bold text-[#8b1a1a]">
                Quản lý nội dung truyền thông
              </h2>
              <p className="mt-3 text-[#3a2a1a]/70">
                Hệ thống CMS cho phép biên tập, gắn thẻ, liên kết sự kiện và
                xuất bản đa kênh.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#8b1a1a] px-6 py-3 font-medium text-[#fdf6ec]"
            >
              <Archive className="size-4" />
              Vào trang quản trị CMS
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Bài viết", count: "1,842 mục", icon: FileText, active: true },
              { label: "Hình ảnh", count: "12,480 mục", icon: ImageIcon },
              { label: "Video", count: "326 mục", icon: Film },
              { label: "Tư liệu lịch sử", count: "4,178 mục", icon: Archive },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                className={cn(
                  "rounded-2xl border p-6 text-left transition-colors",
                  item.active
                    ? "border-[#8b1a1a] bg-[#8b1a1a] text-[#fdf6ec]"
                    : "border-[#c4302b]/15 bg-white text-[#3a2a1a]"
                )}
              >
                <item.icon
                  className={cn(
                    "size-6",
                    item.active ? "text-[#f4d03f]" : "text-[#c4302b]"
                  )}
                />
                <p className="font-display mt-4 text-lg font-bold">
                  {item.label}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs font-medium",
                    item.active ? "text-[#fdf6ec]/70" : "text-[#3a2a1a]/60"
                  )}
                >
                  {item.count}
                </p>
              </button>
            ))}
          </div>
          <div className="rounded-3xl border border-[#c4302b]/15 bg-white p-8 shadow-lg">
            <ArticlePreviewList />
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-pad bg-gradient-to-b from-[#fdf6ec] to-[#f5e6cc]">
        <div className="container-ccb grid gap-12 lg:grid-cols-2">
          <div>
            <SectionLabel>— DÒNG CHẢY LỊCH SỬ —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-[#8b1a1a]">
              Hành trình 1890 — 1975
            </h2>
            <p className="mt-4 text-[#3a2a1a]/70">
              Cổng thông tin số hóa các sự kiện lịch sử trọng đại của dân tộc.
            </p>
            <div className="mt-8 overflow-hidden rounded-2xl border-4 border-[#fdf6ec] shadow-xl">
              <img
                src={LANDING_IMAGES.timeline}
                alt="Lịch sử Việt Nam"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
          <div className="relative space-y-10 pl-0 lg:pl-8">
            <div className="absolute top-0 bottom-0 left-6 hidden w-px bg-gradient-to-b from-[#c4302b] via-[#f4d03f] to-[#c4302b] lg:block" />
            {TIMELINE_PERIODS.map((item) => (
              <div key={item.period} className="relative flex gap-6">
                <div className="relative z-10 hidden size-12 shrink-0 items-center justify-center rounded-full border-4 border-[#c4302b] bg-[#fdf6ec] lg:flex">
                  <span className="size-3 rounded-full bg-[#c4302b]" />
                </div>
                <div className="flex-1 rounded-2xl border border-[#c4302b]/15 bg-white/80 p-6 backdrop-blur-sm">
                  <p className="text-base font-semibold tracking-wide text-[#c4302b]">
                    {item.period}
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold text-[#8b1a1a]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#3a2a1a]/70">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Events */}
      <section id="hoat-dong" className="section-pad bg-[#fdf6ec]">
        <div className="container-ccb space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel>— HOẠT ĐỘNG SẮP DIỄN RA —</SectionLabel>
              <h2 className="font-display mt-3 text-4xl font-bold text-[#8b1a1a]">
                Sự kiện cộng đồng nổi bật
              </h2>
            </div>
            <a
              href="#"
              className="rounded-full border-2 border-[#8b1a1a] px-5 py-2.5 text-sm font-medium text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
            >
              Xem tất cả sự kiện →
            </a>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {UPCOMING_EVENTS.map((event) => (
              <article
                key={event.title}
                className="overflow-hidden rounded-2xl border border-[#c4302b]/15 bg-white"
              >
                <div className="relative">
                  <img
                    src={event.image}
                    alt=""
                    className="h-52 w-full object-cover"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-[#c4302b] px-3 py-1 text-xs uppercase tracking-wide text-[#fdf6ec]">
                    {event.tag}
                  </span>
                  <div className="absolute top-4 right-4 rounded-lg bg-[#fdf6ec] px-3 py-2 text-center shadow-lg">
                    <p className="text-xs text-[#c4302b]">{event.month}</p>
                    <p className="text-xl font-bold text-[#8b1a1a]">
                      {event.day}
                    </p>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-lg font-bold text-[#8b1a1a]">
                    {event.title}
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-[#3a2a1a]/70">
                    <li className="flex items-center gap-2">
                      <Calendar className="size-4 shrink-0 text-[#c4302b]" />
                      {event.date}
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0 text-[#c4302b]" />
                      {event.location}
                    </li>
                    <li className="flex items-center gap-2">
                      <Users className="size-4 shrink-0 text-[#c4302b]" />
                      {event.registered}
                    </li>
                  </ul>
                  <button
                    type="button"
                    className="mt-6 w-full rounded-full border border-[#c4302b]/30 bg-[#fdf6ec] py-2.5 text-sm font-medium text-[#8b1a1a] hover:border-[#c4302b]"
                  >
                    Đăng ký tham gia
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Veteran quotes */}
      <section className="relative overflow-hidden bg-[#f5e6cc] py-24">
        <span className="font-display pointer-events-none absolute top-8 left-8 text-[12rem] leading-none text-[#c4302b]/10">
          &ldquo;
        </span>
        <div className="container-ccb relative space-y-12">
          <div className="text-center">
            <SectionLabel>— TIẾNG NÓI ĐỒNG ĐỘI —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-[#8b1a1a]">
              Lời kể từ những người đã đi qua khói lửa
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {VETERAN_QUOTES.map((v) => (
              <div
                key={v.name}
                className={cn(
                  "rounded-2xl border border-[#c4302b]/10 bg-[#fdf6ec] p-7 shadow-lg",
                  v.elevated && "md:-translate-y-6"
                )}
              >
                <Quote className="size-8 text-[#c4302b]" />
                <p className="font-display mt-4 text-base italic leading-relaxed text-[#3a2a1a]">
                  {v.quote}
                </p>
                <div className="mt-6 flex items-center gap-4 border-t border-[#c4302b]/15 pt-6">
                  <img
                    src={v.image}
                    alt=""
                    className="size-14 rounded-full border-2 border-[#c4302b] object-cover"
                  />
                  <div>
                    <p className="font-semibold text-[#8b1a1a]">{v.name}</p>
                    <p className="text-xs text-[#3a2a1a]/70">{v.unit}</p>
                    <p className="text-xs text-[#c4302b]">{v.years}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-[#8b1a1a] py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,#c4302b_0%,transparent_50%),radial-gradient(ellipse_at_80%_50%,#f4d03f_0%,transparent_40%)] opacity-20" />
        <div className="container-ccb relative mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full border-2 border-[#f4d03f] bg-[#f4d03f]/10">
            <Users className="size-8 text-[#f4d03f]" />
          </div>
          <h2 className="font-display text-4xl font-bold text-[#fdf6ec] sm:text-5xl">
            Cùng góp sức xây dựng kho tư liệu sống của dân tộc
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[#fdf6ec]/80">
            Đăng ký tài khoản để chia sẻ kỷ niệm, đóng góp tư liệu và kết nối
            với cộng đồng Cựu chiến binh trên toàn quốc.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="rounded-full bg-[#f4d03f] px-8 py-3.5 font-medium text-[#8b1a1a] shadow-lg hover:bg-[#f4d03f]/90"
            >
              Đăng ký miễn phí
            </Link>
            <button
              type="button"
              className="rounded-full border-2 border-[#fdf6ec]/50 px-8 py-3.5 font-medium text-[#fdf6ec] hover:bg-[#fdf6ec]/10"
            >
              Tải ứng dụng di động
            </button>
          </div>
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}

function FilterRow({
  label,
  options,
}: {
  label: string;
  options: string[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs uppercase tracking-wider text-[#3a2a1a]/60">
        {label}
      </span>
      {options.map((opt, i) => (
        <button
          key={opt}
          type="button"
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium",
            i === 0
              ? "bg-[#8b1a1a] text-[#fdf6ec] shadow-sm"
              : "border border-[#c4302b]/20 bg-[#fdf6ec] text-[#3a2a1a]"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

function TagRow({ tags }: { tags: string[] }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {tags.map((tag) => (
        <span
          key={tag}
          className="rounded-full border border-[#c4302b]/20 bg-[#fdf6ec] px-3 py-1 text-xs text-[#8b1a1a]"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function HistoryCardFooter({ materials }: { materials: string }) {
  return (
    <div className="mt-4 flex items-center justify-between border-t border-[#c4302b]/10 pt-4">
      <span className="text-xs text-[#3a2a1a]/60">{materials}</span>
      <a
        href="#"
        className="inline-flex items-center gap-1 text-sm font-semibold text-[#c4302b]"
      >
        Xem chi tiết
        <ChevronRight className="size-4" />
      </a>
    </div>
  );
}

function CommunityActivitiesBlock() {
  const activities = [
    {
      date: "07/05/2026",
      title: "Hội nghị 70 năm chiến thắng Điện Biên Phủ",
      count: "1,820 CCB tham gia",
    },
    {
      date: "19/05/2026",
      title: "Tri ân các nhân chứng sống tại Trường Sơn",
      count: "640 CCB tham gia",
    },
    {
      date: "30/04/2026",
      title: "Tọa đàm 'Ký ức về Đại thắng Mùa Xuân 1975'",
      count: "980 CCB tham gia",
    },
  ];
  return (
    <div className="rounded-2xl border border-[#f4d03f]/20 bg-[#fdf6ec]/5 p-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="size-5 text-[#f4d03f]" />
          <h3 className="font-display text-xl font-bold text-[#fdf6ec]">
            Hoạt động cộng đồng liên kết
          </h3>
        </div>
        <a
          href="#hoat-dong"
          className="inline-flex items-center gap-1 text-sm font-medium text-[#f4d03f]"
        >
          Xem tất cả
          <ArrowRight className="size-4" />
        </a>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {activities.map((a) => (
          <div
            key={a.title}
            className="rounded-xl border border-[#f4d03f]/10 bg-[#3a1010]/40 p-4"
          >
            <p className="flex items-center gap-2 text-xs text-[#f4d03f]">
              <Calendar className="size-3" />
              {a.date}
            </p>
            <p className="mt-2 text-sm font-medium text-[#fdf6ec]">{a.title}</p>
            <p className="mt-2 text-xs text-[#fdf6ec]/60">{a.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArticlePreviewList() {
  const articles = [
    {
      tag: "Nghiên cứu",
      date: "12/03/2026",
      title:
        "Bài học về nghệ thuật quân sự trong chiến dịch Điện Biên Phủ",
      author: "GS. TS. Trần Văn Thắng",
      views: "24.5K",
    },
    {
      tag: "Hồi ký",
      date: "28/04/2026",
      title:
        "Hồi ức của một chiến sĩ Điện Biên: 'Chúng tôi đã sống trong hầm 56 ngày'",
      author: "Đại tá Nguyễn Văn Bình (CCB)",
      views: "48.1K",
    },
    {
      tag: "Phân tích",
      date: "30/04/2026",
      title: "Vai trò của hậu phương trong thắng lợi mùa Xuân 1975",
      author: "PGS. Lê Thị Hương",
      views: "16.8K",
    },
  ];
  return (
    <div className="divide-y divide-[#c4302b]/10">
      {articles.map((article) => (
        <div
          key={article.title}
          className="flex flex-wrap items-center gap-4 py-5 first:pt-0 last:pb-0"
        >
          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[#c4302b]/10">
            <FileText className="size-7 text-[#c4302b]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#f4d03f]/30 px-2 py-0.5 text-xs text-[#8b1a1a]">
                {article.tag}
              </span>
              <span className="text-xs text-[#3a2a1a]/50">{article.date}</span>
            </div>
            <h3 className="font-display mt-1 font-bold text-[#8b1a1a]">
              {article.title}
            </h3>
            <p className="text-sm text-[#3a2a1a]/70">{article.author}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-sm text-[#3a2a1a]/70">
              <Eye className="size-4" />
              {article.views}
            </span>
            <button
              type="button"
              className="rounded-full border border-[#c4302b]/30 px-4 py-2 text-sm font-medium text-[#8b1a1a]"
            >
              Đọc
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
