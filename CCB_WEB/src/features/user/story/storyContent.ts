/** Static narrative content for the Interactive History Story page (1890–1975). */

export interface StoryChapter {
  id: string;
  year: string;
  yearNum: number;
  title: string;
  subtitle: string;
  quote: string;
  quoteAuthor: string;
  body: string;
  accentColor: "crimson" | "gold" | "ink" | "dusk";
  bgGlyph?: string; // SVG shape hint
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: "birth",
    year: "1890",
    yearNum: 1890,
    title: "Một con người, một vận mệnh dân tộc",
    subtitle: "Nguyễn Sinh Cung chào đời tại làng Kim Liên, Nam Đàn, Nghệ An",
    quote:
      "Tôi chỉ có một ham muốn, ham muốn tột bậc, là làm sao cho nước ta được hoàn toàn độc lập, dân ta được hoàn toàn tự do.",
    quoteAuthor: "— Chủ tịch Hồ Chí Minh",
    body: "Ngày 19 tháng 5 năm 1890, một đứa bé cất tiếng khóc chào đời trên mảnh đất xứ Nghệ. Không ai biết rằng tiếng khóc đó sẽ vang vọng qua thế kỷ, trở thành tiếng gọi độc lập cho cả một dân tộc. Người mang tên Nguyễn Sinh Cung — sau này là Nguyễn Ái Quốc, Hồ Chí Minh.",
    accentColor: "gold",
  },
  {
    id: "departure",
    year: "1911",
    yearNum: 1911,
    title: "Ra đi tìm đường cứu nước",
    subtitle: "Bến cảng Nhà Rồng — điểm khởi đầu của một cuộc trường chinh",
    quote:
      "Phía sau tôi là Tổ quốc. Phía trước là con đường dài, nhưng dù gian nan đến đâu, tôi cũng phải đi.",
    quoteAuthor: "— Lịch sử ghi lại",
    body: "Ngày 5 tháng 6 năm 1911, người thanh niên 21 tuổi bước xuống tàu Amiral Latouche-Tréville tại bến cảng Nhà Rồng, Sài Gòn. Hành lý chỉ là đôi bàn tay trắng và trái tim cháy bỏng yêu nước. Ba mươi năm bôn ba khắp năm châu bốn bể — từ Paris đến Mátxcơva, từ Quảng Châu đến Côn Minh — người con xứ Nghệ đó đã tìm ra con đường cứu nước.",
    accentColor: "crimson",
  },
  {
    id: "party",
    year: "1930",
    yearNum: 1930,
    title: "Đảng Cộng sản Việt Nam thành lập",
    subtitle: "Hội nghị Cửu Long, Hương Cảng — ngọn đuốc soi đường",
    quote:
      "Từ đây, dân tộc Việt Nam có người chèo lái con thuyền cách mạng.",
    quoteAuthor: "— Lịch sử Đảng",
    body: "Ngày 3 tháng 2 năm 1930, tại Hương Cảng (Hồng Kông), dưới sự chủ trì của Nguyễn Ái Quốc, Đảng Cộng sản Việt Nam chính thức ra đời. Đây là bước ngoặt lịch sử, chấm dứt cuộc khủng hoảng về đường lối cứu nước kéo dài gần 30 năm. Từ đây, cuộc kháng chiến của nhân dân Việt Nam có một lực lượng lãnh đạo thống nhất, có đường lối rõ ràng.",
    accentColor: "crimson",
  },
  {
    id: "revolution",
    year: "1945",
    yearNum: 1945,
    title: "Cách mạng Tháng Tám — Khai sinh nước Việt Nam Dân chủ Cộng hòa",
    subtitle: "Quảng trường Ba Đình, 2 tháng 9 năm 1945",
    quote:
      "Tất cả mọi người đều sinh ra có quyền bình đẳng. Tạo hóa cho họ những quyền không ai có thể xâm phạm được; trong những quyền ấy, có quyền được sống, quyền tự do và quyền mưu cầu hạnh phúc.",
    quoteAuthor: "— Tuyên ngôn Độc lập, Hồ Chí Minh đọc ngày 2/9/1945",
    body: "Mùa thu năm 1945, toàn thể dân tộc Việt Nam đứng dậy như một người, làm nên cuộc Cách mạng Tháng Tám vĩ đại. Ngày 2 tháng 9, trên quảng trường Ba Đình lịch sử, Chủ tịch Hồ Chí Minh đọc bản Tuyên ngôn Độc lập, khai sinh ra nước Việt Nam Dân chủ Cộng hòa — nhà nước công nông đầu tiên ở Đông Nam Á.",
    accentColor: "gold",
  },
  {
    id: "french-war",
    year: "1946–1954",
    yearNum: 1946,
    title: "Chín năm kháng chiến — Điện Biên Phủ vang vọng địa cầu",
    subtitle: "56 ngày đêm quyết định vận mệnh Đông Dương",
    quote:
      "Quyết tử để Tổ quốc quyết sinh.",
    quoteAuthor: "— Lời thề của các chiến sĩ Vệ quốc đoàn",
    body: "Chín năm trường kỳ kháng chiến chống thực dân Pháp kết thúc bằng chiến thắng lừng lẫy Điện Biên Phủ ngày 7 tháng 5 năm 1954. Dưới sự chỉ huy của Đại tướng Võ Nguyên Giáp, quân và dân ta đã đập tan cứ điểm kiên cố nhất Đông Dương, buộc 16.200 lính Pháp đầu hàng. Tiếng súng Điện Biên Phủ đã vang vọng khắp thế giới — dấu chấm hết cho chủ nghĩa thực dân cũ.",
    accentColor: "ink",
  },
  {
    id: "american-war",
    year: "1954–1975",
    yearNum: 1954,
    title: "Cuộc trường chinh thứ hai — Đường Trường Sơn huyền thoại",
    subtitle: "Hai mươi mốt năm — một thế hệ hi sinh cho tự do",
    quote:
      "Dù phải đốt cháy cả dãy Trường Sơn cũng phải giành cho được độc lập.",
    quoteAuthor: "— Chủ tịch Hồ Chí Minh",
    body: "Hai mươi mốt năm kháng chiến chống Mỹ (1954–1975) là cuộc chiến tranh nhân dân vĩ đại nhất thế kỷ XX. Đường Trường Sơn — được gọi là 'đường Hồ Chí Minh' — trở thành huyết mạch của cuộc kháng chiến: hàng triệu tấn vũ khí, lương thực, hàng chục vạn chiến sĩ tiếp viện miền Nam dưới bom đạn ngày đêm. Trên 3 triệu liệt sĩ đã ngã xuống để Tổ quốc trường tồn.",
    accentColor: "dusk",
  },
];

export const STORY_EPILOGUE = {
  date: "30 · 4 · 1975",
  title: "Hòa bình. Thống nhất. Tự do.",
  quote:
    "Bắc Nam sum họp, xuân nào vui hơn xuân này — bốn mươi năm trôi qua, dân tộc Việt Nam vẫn khắc ghi công lao những người đã đổ máu vì sự trường tồn của đất nước.",
  cta: "Gặp gỡ những nhân chứng lịch sử",
  ctaTo: "/veterans",
  ctaSecondary: "Khám phá sự kiện lịch sử",
  ctaSecondaryTo: "/history",
};

export const STORY_META = {
  title: "Hành Trình Lịch Sử — 1890 đến 1975",
  description:
    "Một cuộc hành trình kể chuyện điện ảnh về lịch sử dân tộc Việt Nam, từ ngày Bác Hồ chào đời đến ngày toàn thắng 30/4/1975.",
  mobileWarning:
    "Trang Kể chuyện Lịch sử sử dụng hiệu ứng đồ họa nâng cao. Để có trải nghiệm tốt nhất, vui lòng dùng máy tính hoặc máy tính bảng nằm ngang.",
};
