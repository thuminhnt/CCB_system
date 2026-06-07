import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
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
import { PageMeta } from "@/features/public/_shared/PageMeta";
import { useLandingData } from "./useLandingData";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDate } from "@/lib/formatLocaleDate";
import {
  FEATURES,
  HISTORY_EVENTS,
  LANDING_IMAGES,
  STATS,
  TIMELINE_PERIODS,
  UPCOMING_EVENTS,
  VETERAN_QUOTES,
} from "./landingContent";
import type { Article } from "@/features/admin/articles/article.types";
import "./landing.css";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-sm tracking-[0.3em] text-brand-red">{children}</p>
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
  const navigate = useNavigate();
  const { t, locale } = useI18n();
  const { data: landingData } = useLandingData();
  const [searchQuery, setSearchQuery] = useState("");

  const historyEvents =
    landingData.historyEvents.length > 0 ? landingData.historyEvents : null;
  const mockFeatured = HISTORY_EVENTS.find((e) => e.featured);
  const mockGridHistory = HISTORY_EVENTS.filter((e) => !e.featured);
  const landingArticles = landingData.articles;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  };

  return (
    <div className="landing-page min-h-screen">
      <PageMeta
        title={t("public.landing.meta_title")}
        description={t("public.landing.meta_description")}
      />
      <LandingHeader />

      {/* Hero */}
      <section className="bg-brand-cream py-16 lg:py-24">
        <div className="container-ccb grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-red/40 bg-brand-red/5 px-4 py-1.5 text-sm text-brand-red-dark">
              <span className="size-2 rounded-full bg-brand-red" />
              Kỷ niệm 80 năm thành lập QĐND Việt Nam
            </span>
            <h1 className="font-display text-4xl font-bold leading-tight text-brand-red-dark sm:text-5xl lg:text-[3.6rem] lg:leading-[1.1]">
              Gìn giữ ký ức,
              <br />
              kết nối thế hệ
              <br />
              người lính Cụ Hồ
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-brand-brown/80">
              Hệ thống quản lý thông tin và kết nối cộng đồng Cựu chiến binh
              Việt Nam — nơi lưu giữ lịch sử, tri ân đồng đội và lan tỏa giá
              trị anh hùng.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-3.5 text-base font-medium text-brand-cream shadow-lg shadow-brand-red/30 transition-colors hover:bg-brand-red-dark"
              >
                Tham gia cộng đồng
                <ArrowRight className="size-4" />
              </Link>
              <Link
                to="/veterans"
                className="inline-flex items-center rounded-full border-2 border-brand-red-dark px-6 py-3.5 text-base font-medium text-brand-red-dark transition-colors hover:bg-brand-red-dark/5"
              >
                {t("public.landing.lookup_veterans")}
              </Link>
            </div>
            <div className="flex flex-wrap gap-8 border-t border-brand-red-dark/15 pt-6">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-brand-red/10">
                  <Users className="size-5 text-brand-red" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-brand-red-dark">
                    2.4M+
                  </p>
                  <p className="text-xs uppercase tracking-wider text-brand-brown/60">
                    Hội viên
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-brand-red/10">
                  <MapPin className="size-5 text-brand-red" />
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-brand-red-dark">
                    63
                  </p>
                  <p className="text-xs uppercase tracking-wider text-brand-brown/60">
                    Tỉnh thành
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-3xl shadow-2xl shadow-brand-red-dark/30">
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
      <section className="bg-brand-red-dark py-16">
        <div className="container-ccb space-y-12">
          <div className="text-center">
            <p className="text-sm tracking-[0.35em] text-brand-gold">
              — CON SỐ THỐNG KÊ —
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-brand-cream">
              Sức mạnh của khối đại đoàn kết
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => {
              const Icon = STAT_ICONS[stat.icon];
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-brand-gold/20 bg-brand-cream/5 p-6"
                >
                  <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-brand-gold/30 bg-brand-gold/10">
                    <Icon className="size-5 text-brand-gold" />
                  </div>
                  <p className="font-display text-3xl font-bold text-brand-cream">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm text-brand-cream/90">{stat.label}</p>
                  <p className="mt-2 text-xs text-brand-gold/70">{stat.hint}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section-pad bg-brand-cream">
        <div className="container-ccb space-y-12">
          <div className="max-w-2xl">
            <SectionLabel>— TÍNH NĂNG HỆ THỐNG —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-brand-red-dark">
              Mọi điều cần thiết để gìn giữ và lan tỏa giá trị
            </h2>
            <p className="mt-4 text-brand-brown/70">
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
                  className="rounded-2xl border border-brand-red/15 bg-white p-7 shadow-sm"
                >
                  <div className="mb-5 flex size-14 items-center justify-center rounded-xl bg-gradient-to-br from-brand-red to-brand-red-dark shadow-md shadow-brand-red/20">
                    <Icon className="size-6 text-brand-gold" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-brand-red-dark">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-brand-brown/70">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* History portal */}
      <section id="lich-su" className="section-pad bg-brand-cream">
        <div className="container-ccb space-y-10">
          <div className="mx-auto max-w-3xl text-center">
            <SectionLabel>— CỔNG LỊCH SỬ SỐ —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-brand-red-dark sm:text-5xl">
              Kho tư liệu các sự kiện lịch sử
              <br />
              1890 — 1975
            </h2>
            <p className="mt-4 text-brand-brown/70">
              Tra cứu, khám phá và lan tỏa những trang sử oanh liệt của dân tộc.
            </p>
          </div>

          <div
            id="tra-cuu"
            className="rounded-3xl border border-brand-red/15 bg-white p-8 shadow-lg shadow-brand-red/5"
          >
            <form onSubmit={handleSearch} className="flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-brown/40" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("public.landing.search_placeholder")}
                  className="w-full rounded-full border border-brand-red/20 bg-brand-cream py-3.5 pr-4 pl-12 text-base outline-none focus:border-brand-red/50"
                />
              </div>
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3.5 font-medium text-brand-cream shadow-md"
              >
                <Search className="size-4" />
                {t("public.landing.search_submit")}
              </button>
            </form>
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
            <p className="text-sm text-brand-brown/70">
              {historyEvents
                ? t("public.landing.history_count", { count: historyEvents.length })
                : "Hiển thị 6 sự kiện lịch sử tiêu biểu"}
            </p>
            <div className="flex gap-2">
              {["Thẻ", "Dòng thời gian", "Bản đồ"].map((tab, i) => (
                <button
                  key={tab}
                  type="button"
                  className={cn(
                    "rounded-lg px-4 py-2 text-sm font-medium",
                    i === 0
                      ? "bg-brand-red-dark text-brand-cream"
                      : "text-brand-brown/60 hover:text-brand-red-dark"
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {historyEvents ? (
              historyEvents.map((event, index) => (
                <Link
                  key={event.id}
                  to={`/history/${event.slug}`}
                  className={cn(
                    "overflow-hidden rounded-2xl border border-brand-red/15 bg-white p-5 transition-shadow hover:shadow-md",
                    index === 0 && "lg:row-span-2"
                  )}
                >
                  <p className="text-xs font-semibold tracking-wide text-brand-red">
                    {event.yearStart}
                    {event.yearEnd && event.yearEnd !== event.yearStart
                      ? ` — ${event.yearEnd}`
                      : ""}
                  </p>
                  <h3
                    className={cn(
                      "font-display mt-2 font-bold text-brand-red-dark",
                      index === 0 ? "text-xl" : "text-lg"
                    )}
                  >
                    {event.title}
                  </h3>
                  {event.overview ? (
                    <p className="mt-2 text-sm text-brand-brown/75 line-clamp-4">
                      {event.overview}
                    </p>
                  ) : null}
                  {event.tags.length > 0 ? <TagRow tags={[...event.tags]} /> : null}
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-red">
                    {t("public.landing.view_detail")}
                    <ChevronRight className="size-4" />
                  </span>
                </Link>
              ))
            ) : (
              <>
                {mockFeatured && (
                  <article className="overflow-hidden rounded-2xl border border-brand-red/15 bg-white lg:row-span-2">
                    <img
                      src={mockFeatured.image}
                      alt=""
                      className="h-64 w-full object-cover lg:h-full lg:min-h-[280px]"
                    />
                    <div className="p-5">
                      <h3 className="font-display text-xl font-bold text-brand-red-dark">
                        {mockFeatured.title}
                      </h3>
                      <p className="mt-2 text-sm text-brand-brown/75">
                        {mockFeatured.excerpt}
                      </p>
                      <TagRow tags={[...mockFeatured.tags]} />
                      <HistoryCardFooter materials={mockFeatured.materials} />
                    </div>
                  </article>
                )}
                {mockGridHistory.slice(0, 1).map((event) => (
                  <article
                    key={event.title}
                    className="overflow-hidden rounded-2xl border border-brand-red/15 bg-white lg:col-span-2"
                  >
                    <img
                      src={event.image}
                      alt=""
                      className="h-48 w-full object-cover"
                    />
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold text-brand-red-dark">
                        {event.title}
                      </h3>
                      <p className="mt-2 text-sm text-brand-brown/75">
                        {event.excerpt}
                      </p>
                      <TagRow tags={[...event.tags]} />
                      <HistoryCardFooter materials={event.materials} />
                    </div>
                  </article>
                ))}
                {mockGridHistory.slice(1).map((event) => (
                  <article
                    key={event.title}
                    className="overflow-hidden rounded-2xl border border-brand-red/15 bg-white"
                  >
                    <img
                      src={event.image}
                      alt=""
                      className="h-48 w-full object-cover"
                    />
                    <div className="p-5">
                      <h3 className="font-display text-lg font-bold text-brand-red-dark">
                        {event.title}
                      </h3>
                      <p className="mt-2 text-sm text-brand-brown/75">
                        {event.excerpt}
                      </p>
                      <TagRow tags={[...event.tags]} />
                      <HistoryCardFooter materials={event.materials} />
                    </div>
                  </article>
                ))}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Event landing sample — Điện Biên Phủ */}
      <section className="section-pad bg-gradient-to-b from-brand-cream via-brand-warm to-brand-cream">
        <div className="container-ccb space-y-8">
          <p className="text-center text-sm tracking-[0.3em] text-brand-red">
            — LANDING PAGE MẪU —
          </p>
          <div className="relative overflow-hidden rounded-3xl shadow-2xl shadow-brand-red-dark/30">
            <img
              src={LANDING_IMAGES.dienBienPhu}
              alt="Chiến dịch Điện Biên Phủ"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-brand-maroon/95 via-brand-maroon/70 to-brand-maroon/30" />
            <div className="relative px-8 py-16 sm:px-12 lg:py-24">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/20 px-4 py-1.5 text-sm text-brand-gold">
                <span className="size-2 rounded-full bg-brand-gold" />
                Sự kiện tiêu điểm · 1954
              </span>
              <h2 className="font-display mt-6 max-w-lg text-4xl font-bold leading-tight text-brand-cream sm:text-5xl">
                Chiến dịch
                <br />
                Điện Biên Phủ
              </h2>
              <p className="mt-4 max-w-xl text-brand-cream/85">
                &ldquo;Lừng lẫy năm châu, chấn động địa cầu&rdquo; — 56 ngày
                đêm quyết chiến quyết thắng.
              </p>
              <div className="mt-6 flex flex-wrap gap-6 text-sm text-brand-cream">
                <span className="flex items-center gap-2">
                  <Calendar className="size-4 text-brand-gold" />
                  13/3 – 7/5/1954
                </span>
                <span className="flex items-center gap-2">
                  <MapPin className="size-4 text-brand-gold" />
                  Mường Thanh, Điện Biên
                </span>
                <span className="flex items-center gap-2">
                  <Archive className="size-4 text-brand-gold" />
                  318 tư liệu
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-brand-red/15 bg-white px-4 py-2 shadow-sm">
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
                  className="rounded-full px-4 py-2 text-sm text-brand-brown hover:bg-brand-cream"
                >
                  {tab}
                </a>
              ))}
            </nav>
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 rounded-2xl border border-brand-red/15 bg-white p-8 lg:col-span-3">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-red text-sm font-bold text-brand-gold">
                  I
                </span>
                <h3 className="font-display text-2xl font-bold text-brand-red-dark">
                  Giới thiệu tổng quan
                </h3>
              </div>
              <p className="text-brand-brown leading-relaxed">
                Chiến dịch Điện Biên Phủ là trận quyết chiến chiến lược quyết
                định thắng lợi của cuộc kháng chiến chống thực dân Pháp.
              </p>
              <p className="text-brand-brown leading-relaxed">
                Chiến thắng Điện Biên Phủ đã trực tiếp dẫn tới việc ký Hiệp
                định Geneva, chấm dứt chiến tranh, lập lại hòa bình.
              </p>
            </div>
            <div className="rounded-2xl bg-brand-red-dark p-8 lg:col-span-2">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-gold text-sm font-bold text-brand-red-dark">
                  II
                </span>
                <h3 className="font-display text-2xl font-bold text-brand-cream">
                  Bối cảnh
                </h3>
              </div>
              <ul className="mt-6 space-y-4 text-sm text-brand-cream">
                {[
                  "Sau 8 năm kháng chiến, quân Pháp ngày càng sa lầy vào thế bị động.",
                  "Pháp xây dựng tập đoàn cứ điểm Điện Biên Phủ thành pháo đài vững chắc.",
                  "Bộ Chính trị quyết định mở chiến dịch quyết chiến quyết thắng.",
                  "Hơn 261.000 dân công cùng bộ đội chủ lực tham gia chiến dịch.",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="text-brand-gold">★</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-red text-sm font-bold text-brand-gold">
                III
              </span>
              <h3 className="font-display text-2xl font-bold text-brand-red-dark">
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
                  className="relative rounded-2xl border border-brand-red/15 bg-white p-8 pt-10"
                >
                  <span className="absolute -top-5 left-8 flex size-12 items-center justify-center rounded-full bg-brand-red font-display text-2xl font-bold text-brand-gold shadow-lg">
                    {phase.step}
                  </span>
                  <p className="text-sm font-semibold tracking-wide text-brand-red">
                    {phase.date}
                  </p>
                  <h4 className="font-display mt-2 text-lg font-bold text-brand-red-dark">
                    {phase.title}
                  </h4>
                  <p className="mt-2 text-sm text-brand-brown/75">{phase.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-red text-sm font-bold text-brand-gold">
                IV
              </span>
              <h3 className="font-display text-2xl font-bold text-brand-red-dark">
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
                  className="group relative overflow-hidden rounded-2xl border-4 border-brand-cream shadow-lg"
                >
                  <img
                    src={person.image}
                    alt={person.name}
                    className="aspect-[3/4] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-maroon/80 to-transparent" />
                  <div className="absolute right-0 bottom-0 left-0 p-4">
                    <p className="font-display font-bold text-brand-cream">
                      {person.name}
                    </p>
                    <p className="text-xs text-brand-gold">{person.role}</p>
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
        className="section-pad bg-gradient-to-br from-brand-red-dark to-brand-maroon text-brand-cream"
      >
        <div className="container-ccb space-y-12">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm tracking-[0.3em] text-brand-gold">
              — NHÂN CHỨNG SỐNG —
            </p>
            <h2 className="font-display mt-3 text-4xl font-bold">
              Nhân chứng sống — Cầu nối giữa
              <br />
              lịch sử và hiện tại
            </h2>
            <p className="mt-4 text-brand-cream/80">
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
                className="rounded-2xl border border-brand-gold/20 bg-brand-cream/5 p-8"
              >
                <Quote className="size-10 text-brand-gold/40" />
                <p className="font-display mt-4 text-lg italic leading-relaxed">
                  {w.quote}
                </p>
                <div className="mt-6 flex items-center gap-4 border-t border-brand-gold/20 pt-6">
                  <img
                    src={w.image}
                    alt=""
                    className="size-16 rounded-full border-2 border-brand-gold object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-display font-bold text-brand-gold">
                      {w.name}
                    </p>
                    <p className="text-xs text-brand-cream/80">{w.role}</p>
                    <p className="text-xs text-brand-cream/60">{w.meta}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-brand-gold">
                      {w.materials}
                    </p>
                    <p className="text-xs text-brand-cream/60">tư liệu</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <CommunityActivitiesBlock />
        </div>
      </section>

      {/* Media library */}
      <section className="section-pad bg-brand-cream">
        <div className="container-ccb space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <SectionLabel>— THƯ VIỆN SỐ —</SectionLabel>
              <h2 className="font-display mt-3 text-4xl font-bold text-brand-red-dark">
                Quản lý nội dung truyền thông
              </h2>
              <p className="mt-3 text-brand-brown/70">
                Hệ thống CMS cho phép biên tập, gắn thẻ, liên kết sự kiện và
                xuất bản đa kênh.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full bg-brand-red-dark px-6 py-3 font-medium text-brand-cream"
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
                    ? "border-brand-red-dark bg-brand-red-dark text-brand-cream"
                    : "border-brand-red/15 bg-white text-brand-brown"
                )}
              >
                <item.icon
                  className={cn(
                    "size-6",
                    item.active ? "text-brand-gold" : "text-brand-red"
                  )}
                />
                <p className="font-display mt-4 text-lg font-bold">
                  {item.label}
                </p>
                <p
                  className={cn(
                    "mt-1 text-xs font-medium",
                    item.active ? "text-brand-cream/70" : "text-brand-brown/60"
                  )}
                >
                  {item.count}
                </p>
              </button>
            ))}
          </div>
          <div className="rounded-3xl border border-brand-red/15 bg-white p-8 shadow-lg">
            <ArticlePreviewList articles={landingArticles} />
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-pad bg-gradient-to-b from-brand-cream to-brand-warm">
        <div className="container-ccb grid gap-12 lg:grid-cols-2">
          <div>
            <SectionLabel>— DÒNG CHẢY LỊCH SỬ —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-brand-red-dark">
              Hành trình 1890 — 1975
            </h2>
            <p className="mt-4 text-brand-brown/70">
              Cổng thông tin số hóa các sự kiện lịch sử trọng đại của dân tộc.
            </p>
            <div className="mt-8 overflow-hidden rounded-2xl border-4 border-brand-cream shadow-xl">
              <img
                src={LANDING_IMAGES.timeline}
                alt="Lịch sử Việt Nam"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
          <div className="relative space-y-10 pl-0 lg:pl-8">
            <div className="absolute top-0 bottom-0 left-6 hidden w-px bg-gradient-to-b from-brand-red via-brand-gold to-brand-red lg:block" />
            {TIMELINE_PERIODS.map((item) => (
              <div key={item.period} className="relative flex gap-6">
                <div className="relative z-10 hidden size-12 shrink-0 items-center justify-center rounded-full border-4 border-brand-red bg-brand-cream lg:flex">
                  <span className="size-3 rounded-full bg-brand-red" />
                </div>
                <div className="flex-1 rounded-2xl border border-brand-red/15 bg-white/80 p-6 backdrop-blur-sm">
                  <p className="text-base font-semibold tracking-wide text-brand-red">
                    {item.period}
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold text-brand-red-dark">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-brand-brown/70">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Events */}
      <section id="hoat-dong" className="section-pad bg-brand-cream">
        <div className="container-ccb space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionLabel>— HOẠT ĐỘNG SẮP DIỄN RA —</SectionLabel>
              <h2 className="font-display mt-3 text-4xl font-bold text-brand-red-dark">
                Sự kiện cộng đồng nổi bật
              </h2>
            </div>
            <Link
              to="/events"
              className="rounded-full border-2 border-brand-red-dark px-5 py-2.5 text-sm font-medium text-brand-red-dark hover:bg-brand-red-dark/5"
            >
              {t("public.landing.view_all_events")} →
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {landingData.upcomingEvents.length > 0 ? (
              landingData.upcomingEvents.map((event) => {
                const date = new Date(event.eventDate);
                const day = date.getDate().toString().padStart(2, "0");
                const month = (date.getMonth() + 1).toString().padStart(2, "0");
                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                    className="overflow-hidden rounded-2xl border border-brand-red/15 bg-white"
                  >
                    <div className="relative bg-brand-red/10 p-6">
                      <span className="absolute top-4 right-4 rounded-lg bg-brand-cream px-3 py-2 text-center shadow-lg">
                        <p className="text-xs text-brand-red">{month}</p>
                        <p className="text-xl font-bold text-brand-red-dark">{day}</p>
                      </span>
                      <h3 className="font-display pr-16 text-lg font-bold text-brand-red-dark">
                        {event.title}
                      </h3>
                    </div>
                    <div className="p-6">
                      <ul className="space-y-2 text-sm text-brand-brown/70">
                        <li className="flex items-center gap-2">
                          <Calendar className="size-4 shrink-0 text-brand-red" />
                          {formatLocaleDate(event.eventDate, locale)}
                        </li>
                        {event.location ? (
                          <li className="flex items-center gap-2">
                            <MapPin className="size-4 shrink-0 text-brand-red" />
                            {event.location}
                          </li>
                        ) : null}
                        <li className="flex items-center gap-2">
                          <Users className="size-4 shrink-0 text-brand-red" />
                          {t("user_home.events.registered", {
                            count: event.currentParticipants,
                          })}
                        </li>
                      </ul>
                    </div>
                  </Link>
                );
              })
            ) : (
              UPCOMING_EVENTS.map((event) => (
              <article
                key={event.title}
                className="overflow-hidden rounded-2xl border border-brand-red/15 bg-white"
              >
                <div className="relative">
                  <img
                    src={event.image}
                    alt=""
                    className="h-52 w-full object-cover"
                  />
                  <span className="absolute top-4 left-4 rounded-full bg-brand-red px-3 py-1 text-xs uppercase tracking-wide text-brand-cream">
                    {event.tag}
                  </span>
                  <div className="absolute top-4 right-4 rounded-lg bg-brand-cream px-3 py-2 text-center shadow-lg">
                    <p className="text-xs text-brand-red">{event.month}</p>
                    <p className="text-xl font-bold text-brand-red-dark">
                      {event.day}
                    </p>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-display text-lg font-bold text-brand-red-dark">
                    {event.title}
                  </h3>
                  <ul className="mt-4 space-y-2 text-sm text-brand-brown/70">
                    <li className="flex items-center gap-2">
                      <Calendar className="size-4 shrink-0 text-brand-red" />
                      {event.date}
                    </li>
                    <li className="flex items-center gap-2">
                      <MapPin className="size-4 shrink-0 text-brand-red" />
                      {event.location}
                    </li>
                    <li className="flex items-center gap-2">
                      <Users className="size-4 shrink-0 text-brand-red" />
                      {event.registered}
                    </li>
                  </ul>
                  <button
                    type="button"
                    className="mt-6 w-full rounded-full border border-brand-red/30 bg-brand-cream py-2.5 text-sm font-medium text-brand-red-dark hover:border-brand-red"
                  >
                    Đăng ký tham gia
                  </button>
                </div>
              </article>
            ))
            )}
          </div>
        </div>
      </section>

      {/* Veteran quotes */}
      <section className="relative overflow-hidden bg-brand-warm py-24">
        <span className="font-display pointer-events-none absolute top-8 left-8 text-[12rem] leading-none text-brand-red/10">
          &ldquo;
        </span>
        <div className="container-ccb relative space-y-12">
          <div className="text-center">
            <SectionLabel>— TIẾNG NÓI ĐỒNG ĐỘI —</SectionLabel>
            <h2 className="font-display mt-3 text-4xl font-bold text-brand-red-dark">
              Lời kể từ những người đã đi qua khói lửa
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {VETERAN_QUOTES.map((v) => (
              <div
                key={v.name}
                className={cn(
                  "rounded-2xl border border-brand-red/10 bg-brand-cream p-7 shadow-lg",
                  v.elevated && "md:-translate-y-6"
                )}
              >
                <Quote className="size-8 text-brand-red" />
                <p className="font-display mt-4 text-base italic leading-relaxed text-brand-brown">
                  {v.quote}
                </p>
                <div className="mt-6 flex items-center gap-4 border-t border-brand-red/15 pt-6">
                  <img
                    src={v.image}
                    alt=""
                    className="size-14 rounded-full border-2 border-brand-red object-cover"
                  />
                  <div>
                    <p className="font-semibold text-brand-red-dark">{v.name}</p>
                    <p className="text-xs text-brand-brown/70">{v.unit}</p>
                    <p className="text-xs text-brand-red">{v.years}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative overflow-hidden bg-brand-red-dark py-24">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,var(--brand-red)_0%,transparent_50%),radial-gradient(ellipse_at_80%_50%,var(--brand-gold)_0%,transparent_40%)] opacity-20" />
        <div className="container-ccb relative mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full border-2 border-brand-gold bg-brand-gold/10">
            <Users className="size-8 text-brand-gold" />
          </div>
          <h2 className="font-display text-4xl font-bold text-brand-cream sm:text-5xl">
            Cùng góp sức xây dựng kho tư liệu sống của dân tộc
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-brand-cream/80">
            Đăng ký tài khoản để chia sẻ kỷ niệm, đóng góp tư liệu và kết nối
            với cộng đồng Cựu chiến binh trên toàn quốc.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="rounded-full bg-brand-gold px-8 py-3.5 font-medium text-brand-red-dark shadow-lg hover:bg-brand-gold/90"
            >
              Đăng ký miễn phí
            </Link>
            <button
              type="button"
              className="rounded-full border-2 border-brand-cream/50 px-8 py-3.5 font-medium text-brand-cream hover:bg-brand-cream/10"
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
      <span className="text-xs uppercase tracking-wider text-brand-brown/60">
        {label}
      </span>
      {options.map((opt, i) => (
        <button
          key={opt}
          type="button"
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium",
            i === 0
              ? "bg-brand-red-dark text-brand-cream shadow-sm"
              : "border border-brand-red/20 bg-brand-cream text-brand-brown"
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
          className="rounded-full border border-brand-red/20 bg-brand-cream px-3 py-1 text-xs text-brand-red-dark"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

function HistoryCardFooter({
  materials,
  slug,
}: {
  materials: string;
  slug?: string;
}) {
  return (
    <div className="mt-4 flex items-center justify-between border-t border-brand-red/10 pt-4">
      <span className="text-xs text-brand-brown/60">{materials}</span>
      {slug ? (
        <Link
          to={`/history/${slug}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-red"
        >
          Xem chi tiết
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <a
          href="#"
          className="inline-flex items-center gap-1 text-sm font-semibold text-brand-red"
        >
          Xem chi tiết
          <ChevronRight className="size-4" />
        </a>
      )}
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
    <div className="rounded-2xl border border-brand-gold/20 bg-brand-cream/5 p-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="size-5 text-brand-gold" />
          <h3 className="font-display text-xl font-bold text-brand-cream">
            Hoạt động cộng đồng liên kết
          </h3>
        </div>
        <a
          href="#hoat-dong"
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-gold"
        >
          Xem tất cả
          <ArrowRight className="size-4" />
        </a>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {activities.map((a) => (
          <div
            key={a.title}
            className="rounded-xl border border-brand-gold/10 bg-brand-maroon/40 p-4"
          >
            <p className="flex items-center gap-2 text-xs text-brand-gold">
              <Calendar className="size-3" />
              {a.date}
            </p>
            <p className="mt-2 text-sm font-medium text-brand-cream">{a.title}</p>
            <p className="mt-2 text-xs text-brand-cream/60">{a.count}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArticlePreviewList({ articles }: { articles: Article[] }) {
  const { t, locale } = useI18n();

  if (articles.length === 0) {
    const fallback = [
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
      <div className="divide-y divide-[var(--brand-red)]/10">
        {fallback.map((article) => (
          <div
            key={article.title}
            className="flex flex-wrap items-center gap-4 py-5 first:pt-0 last:pb-0"
          >
            <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-brand-red/10">
              <FileText className="size-7 text-brand-red" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand-gold/30 px-2 py-0.5 text-xs text-brand-red-dark">
                  {article.tag}
                </span>
                <span className="text-xs text-brand-brown/50">{article.date}</span>
              </div>
              <h3 className="font-display mt-1 font-bold text-brand-red-dark">
                {article.title}
              </h3>
              <p className="text-sm text-brand-brown/70">{article.author}</p>
            </div>
            <Link
              to="/news"
              className="rounded-full border border-brand-red/30 px-4 py-2 text-sm font-medium text-brand-red-dark"
            >
              {t("public.landing.read_article")}
            </Link>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="divide-y divide-[var(--brand-red)]/10">
      {articles.map((article) => (
        <div
          key={article.id}
          className="flex flex-wrap items-center gap-4 py-5 first:pt-0 last:pb-0"
        >
          <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-brand-red/10">
            <FileText className="size-7 text-brand-red" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {article.tags[0] ? (
                <span className="rounded-full bg-brand-gold/30 px-2 py-0.5 text-xs text-brand-red-dark">
                  {article.tags[0]}
                </span>
              ) : null}
              {article.publishedAt ? (
                <span className="text-xs text-brand-brown/50">
                  {formatLocaleDate(article.publishedAt, locale)}
                </span>
              ) : null}
            </div>
            <h3 className="font-display mt-1 font-bold text-brand-red-dark">
              {article.title}
            </h3>
            <p className="text-sm text-brand-brown/70">{article.authorName}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-sm text-brand-brown/70">
              <Eye className="size-4" />
              {article.viewCount.toLocaleString(locale === "vi" ? "vi-VN" : "en-US")}
            </span>
            <Link
              to={`/news/${article.slug}`}
              className="rounded-full border border-brand-red/30 px-4 py-2 text-sm font-medium text-brand-red-dark"
            >
              {t("public.landing.read_article")}
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
