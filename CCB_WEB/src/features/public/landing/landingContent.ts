export const LANDING_IMAGES = {
  hero:
    "https://images.unsplash.com/photo-1578262768980-d736ba6ed7a0?w=1200&q=80",
  timeline:
    "https://images.unsplash.com/photo-1527481138381-791a20fcee66?w=800&q=80",
  dienBienPhu:
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1400&q=80",
  eventAug: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
  eventSep: "https://images.unsplash.com/photo-1519682337059-a94d519337bc?w=600&q=80",
  eventOct: "https://images.unsplash.com/photo-1501785888041-7b9a7b630a3a?w=600&q=80",
  history1:
    "https://images.unsplash.com/photo-1578262768980-d736ba6ed7a0?w=600&q=80",
  history2:
    "https://images.unsplash.com/photo-1540979388789-cee05df8e0c0?w=900&q=80",
  history3:
    "https://images.unsplash.com/photo-1527481138381-791a20fcee66?w=600&q=80",
  history4:
    "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
  history5:
    "https://images.unsplash.com/photo-1519682337059-a94d519337bc?w=600&q=80",
  history6:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
  witness1:
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80",
  witness2:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80",
  veteran1:
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&q=80",
  veteran2:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80",
  veteran3:
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
  figure1:
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&q=80",
  figure2:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
  figure3:
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80",
  figure4:
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80",
} as const;

export const NAV_LINKS = [
  { label: "Trang chủ", href: "#" },
  { label: "Cộng đồng", href: "#cong-dong" },
  { label: "Hoạt động", href: "#hoat-dong" },
  { label: "Lịch sử", href: "#lich-su" },
  { label: "Khám phá lịch sử", href: "/user/history" },
  { label: "Liên hệ", href: "#lien-he" },
] as const;

export const STATS = [
  {
    value: "2,418,750",
    label: "Cựu chiến binh đã đăng ký",
    hint: "+12.4% so với năm trước",
    icon: "users" as const,
  },
  {
    value: "8,326",
    label: "Hoạt động trong năm 2026",
    hint: "Hội nghị · Tri ân · Gặp mặt",
    icon: "calendar" as const,
  },
  {
    value: "10,598",
    label: "Đơn vị trên toàn quốc",
    hint: "Cấp xã, huyện, tỉnh",
    icon: "map" as const,
  },
  {
    value: "47,200",
    label: "Tư liệu lịch sử số hóa",
    hint: "Hình ảnh, văn bản, video",
    icon: "archive" as const,
  },
] as const;

export const FEATURES = [
  {
    title: "Hồ sơ Cựu chiến binh",
    description:
      "Quản lý thông tin cá nhân, đơn vị phục vụ, thời gian chiến đấu và huy hiệu trên một nền tảng thống nhất.",
    icon: "id" as const,
  },
  {
    title: "Tra cứu đồng đội",
    description:
      "Tìm kiếm theo đơn vị, địa phương, giai đoạn lịch sử và kết nối lại với đồng đội sau nhiều năm.",
    icon: "search" as const,
  },
  {
    title: "Tổ chức hoạt động",
    description:
      "Tạo sự kiện, hội nghị, lễ tri ân, đăng ký tham gia và quản lý danh sách hội viên.",
    icon: "calendar" as const,
  },
  {
    title: "Kết nối cộng đồng",
    description:
      "Gợi ý kết nối thông minh dựa trên đơn vị, địa phương và kinh nghiệm chiến đấu chung.",
    icon: "network" as const,
  },
  {
    title: "Bản đồ phân bố",
    description:
      "Trực quan hóa cộng đồng cựu chiến binh trên toàn quốc theo tỉnh thành và đơn vị.",
    icon: "map" as const,
  },
  {
    title: "Lịch sử cá nhân",
    description:
      "Lưu trữ dòng thời gian hoạt động, kỷ niệm chương, hình ảnh và tư liệu gia đình.",
    icon: "history" as const,
  },
] as const;

export const HISTORY_EVENTS = [
  {
    title: "Cách mạng Tháng Tám",
    excerpt:
      "Cuộc Tổng khởi nghĩa giành chính quyền, khai sinh nước Việt Nam Dân chủ Cộng hòa.",
    image: LANDING_IMAGES.history1,
    tags: ["Độc lập", "Khởi nghĩa", "Hồ Chí Minh"],
    materials: "142 tư liệu",
    featured: false,
  },
  {
    title: "Chiến dịch Điện Biên Phủ",
    excerpt:
      "56 ngày đêm khoét núi, ngủ hầm — chiến thắng chấn động địa cầu, kết thúc kháng chiến chống Pháp.",
    image: LANDING_IMAGES.history2,
    tags: ["Võ Nguyên Giáp", "Pháp", "1954"],
    materials: "318 tư liệu",
    featured: true,
  },
  {
    title: "Tổng tiến công Mậu Thân",
    excerpt:
      "Cuộc tiến công đồng loạt vào hơn 100 đô thị miền Nam, mở đầu cho giai đoạn quyết liệt.",
    image: LANDING_IMAGES.history3,
    tags: ["Mậu Thân", "Miền Nam", "1968"],
    materials: "204 tư liệu",
    featured: false,
  },
  {
    title: "Giải phóng miền Nam",
    excerpt:
      "Chiến dịch Hồ Chí Minh lịch sử, giải phóng hoàn toàn miền Nam, thống nhất đất nước.",
    image: LANDING_IMAGES.history4,
    tags: ["Thống nhất", "30/4", "Sài Gòn"],
    materials: "487 tư liệu",
    featured: false,
  },
  {
    title: "Khởi nghĩa Yên Bái",
    excerpt:
      "Cuộc khởi nghĩa của Việt Nam Quốc dân Đảng do Nguyễn Thái Học lãnh đạo.",
    image: LANDING_IMAGES.history5,
    tags: ["Nguyễn Thái Học", "Yên Bái"],
    materials: "78 tư liệu",
    featured: false,
  },
  {
    title: "Thành lập Đảng Cộng sản",
    excerpt:
      "Hội nghị hợp nhất các tổ chức cộng sản, thành lập Đảng Cộng sản Việt Nam.",
    image: LANDING_IMAGES.history6,
    tags: ["Đảng CSVN", "Nguyễn Ái Quốc"],
    materials: "96 tư liệu",
    featured: false,
  },
] as const;

export const TIMELINE_PERIODS = [
  {
    period: "1890–1930",
    title: "Phong trào yêu nước",
    description:
      "Khởi nghĩa Yên Bái, Xô Viết Nghệ Tĩnh và sự ra đời của các tổ chức cách mạng.",
  },
  {
    period: "1945",
    title: "Cách mạng Tháng Tám",
    description:
      "Tổng khởi nghĩa giành chính quyền, khai sinh nước Việt Nam Dân chủ Cộng hòa.",
  },
  {
    period: "1946–1954",
    title: "Kháng chiến chống Pháp",
    description:
      "Chín năm trường kỳ kết thúc bằng chiến thắng Điện Biên Phủ lịch sử.",
  },
  {
    period: "1955–1975",
    title: "Kháng chiến chống Mỹ",
    description:
      "Cuộc Tổng tiến công và nổi dậy mùa Xuân 1975, thống nhất đất nước.",
  },
] as const;

export const UPCOMING_EVENTS = [
  {
    title: "Ngày Thương binh — Liệt sĩ toàn quốc",
    date: "27/07/2026",
    location: "Nghĩa trang Trường Sơn, Quảng Trị",
    registered: "1,240 người đã đăng ký",
    tag: "Lễ tri ân",
    month: "07/2026",
    day: "27",
    image: LANDING_IMAGES.eventAug,
  },
  {
    title: "Gặp mặt CCB Sư đoàn 308 — Đại đoàn Quân Tiên Phong",
    date: "02/09/2026",
    location: "Cung Văn hóa Hữu nghị, Hà Nội",
    registered: "562 người đã đăng ký",
    tag: "Hội nghị",
    month: "09/2026",
    day: "02",
    image: LANDING_IMAGES.eventSep,
  },
  {
    title: "Chương trình Đền ơn đáp nghĩa — Tặng nhà tình nghĩa",
    date: "15/10/2026",
    location: "Huyện Thạch Hà, Hà Tĩnh",
    registered: "320 người đã đăng ký",
    tag: "Hoạt động xã hội",
    month: "10/2026",
    day: "15",
    image: LANDING_IMAGES.eventOct,
  },
] as const;

export const VETERAN_QUOTES = [
  {
    quote:
      "Mỗi tấm ảnh được số hóa là một lần đồng đội của tôi trở về bên gia đình.",
    name: "Đại tá Nguyễn Văn Bình",
    unit: "Trung đoàn 174 — Sư đoàn 316",
    years: "1965 — 1975",
    image: LANDING_IMAGES.veteran1,
    elevated: false,
  },
  {
    quote:
      "Hệ thống đã giúp tôi tìm lại được 12 đồng đội cũ sau hơn 40 năm.",
    name: "Trung tá Lê Thị Hồng",
    unit: "Đoàn TNXP — Trường Sơn",
    years: "1968 — 1973",
    image: LANDING_IMAGES.veteran2,
    elevated: true,
  },
  {
    quote:
      "Lịch sử không chỉ ở trong sách. Nó ở trong từng người lính còn sống.",
    name: "Thiếu tướng Trần Quang Minh",
    unit: "Quân đoàn 2 — Binh đoàn Hương Giang",
    years: "1971 — 1975",
    image: LANDING_IMAGES.veteran3,
    elevated: false,
  },
] as const;
