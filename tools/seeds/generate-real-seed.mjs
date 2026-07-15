/**
 * One-shot generator: rewrites CCB_API/Data/Seed/demo_data.json + demo_data_supplement.json
 * with real 1890–1975 historical catalog + media attached to historical_event.
 */
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedDir = join(__dirname, "../../CCB_API/Data/Seed");

const ADMIN = "11111111-1111-1111-1111-111111111111";
const VETERAN_USER = "22222222-2222-2222-2222-222222222222";
const NORMAL_USER = "33333333-3333-3333-3333-333333333333";

const P = {
  p1: "77777777-0000-0000-0000-000000000001",
  p2: "77777777-0000-0000-0000-000000000002",
  p3: "77777777-0000-0000-0000-000000000003",
};

const R = {
  vietnam: "66666666-0000-0000-0000-000000000001",
  hanoi: "66666666-0000-0000-0000-000000000002",
  dienbien: "66666666-0000-0000-0000-000000000003",
  badinh: "66666666-0000-0000-0000-000000000004",
  tphcm: "473d766c-5142-4066-8dd7-42a089cbd2c8",
  thanhhoa: "66666666-0000-0000-0000-000000000005",
  caobang: "66666666-0000-0000-0000-000000000006",
  langson: "66666666-0000-0000-0000-000000000007",
  yenbai: "66666666-0000-0000-0000-000000000008",
  bentre: "66666666-0000-0000-0000-000000000009",
  quangtri: "66666666-0000-0000-0000-00000000000a",
  nghean: "66666666-0000-0000-0000-00000000000b",
  cuchi: "4f876308-26d2-4210-bb50-187a4d17481c",
  truongson: "66666666-0000-0000-0000-00000000000c",
  muongthanh: "66666666-0000-0000-0000-00000000000d",
};

const U = {
  vnttgpq: "55555555-0000-0000-0000-000000000001",
  d312: "55555555-0000-0000-0000-000000000002",
  t141: "55555555-0000-0000-0000-000000000003",
  d308: "55555555-0000-0000-0000-000000000004",
  d304: "55555555-0000-0000-0000-000000000005",
  d316: "55555555-0000-0000-0000-000000000006",
  d351: "55555555-0000-0000-0000-000000000007",
  t209: "55555555-0000-0000-0000-000000000008",
};

const T = {
  khangchien: "eeeeeeee-0000-0000-0000-000000000001",
  dbp: "eeeeeeee-0000-0000-0000-000000000002",
  cmt8: "eeeeeeee-0000-0000-0000-000000000003",
  thongnhat: "eeeeeeee-0000-0000-0000-000000000004",
  vietminh: "eeeeeeee-0000-0000-0000-000000000005",
  maithan: "eeeeeeee-0000-0000-0000-000000000006",
  truongson: "eeeeeeee-0000-0000-0000-000000000007",
  ccb: "eeeeeeee-0000-0000-0000-000000000008",
  diadanh: "eeeeeeee-0000-0000-0000-000000000009",
};

const V = {
  // Home portal IDs 001–005: 001 = living login account (Bế Xuân Trường)
  truong: "88888888-0000-0000-0000-000000000001",
  giot: "88888888-0000-0000-0000-000000000002",
  dinh: "88888888-0000-0000-0000-000000000003",
  thai: "88888888-0000-0000-0000-000000000004",
  troi: "88888888-0000-0000-0000-000000000005",
  tan: "88888888-0000-0000-0000-000000000006",
  dan: "88888888-0000-0000-0000-000000000007",
  dien: "88888888-0000-0000-0000-000000000008",
  songhao: "88888888-0000-0000-0000-000000000009",
  // Historical (no login) — Võ Nguyên Giáp đã mất năm 2013
  giap: "88888888-0000-0000-0000-00000000000a",
};

const E = {
  e1890: "44444444-4444-4444-4444-444444444441",
  e1911: "44444444-4444-4444-4444-444444444442",
  e1919: "44444444-4444-4444-4444-444444444443",
  e1930d: "44444444-4444-4444-4444-444444444444",
  e1930y: "44444444-4444-4444-4444-444444444445",
  e1941p: "44444444-4444-4444-4444-444444444446",
  e1941v: "44444444-4444-4444-4444-444444444447",
  e1944: "44444444-4444-4444-4444-444444444448",
  e1945a: "44444444-4444-4444-4444-444444444449",
  e1945t: "44444444-4444-4444-4444-44444444444a",
  e1945n: "44444444-4444-4444-4444-44444444444b",
  e1950: "44444444-4444-4444-4444-44444444444c",
  e1954d: "44444444-4444-4444-4444-44444444444d",
  e1954g: "44444444-4444-4444-4444-44444444444e",
  e1954h: "44444444-4444-4444-4444-44444444444f",
  e1960d: "44444444-4444-4444-4444-444444444450",
  e1960m: "44444444-4444-4444-4444-444444444451",
  e1960c: "44444444-4444-4444-4444-444444444452",
  e1968: "44444444-4444-4444-4444-444444444453",
  e1965t: "44444444-4444-4444-4444-444444444454",
  e1972q: "44444444-4444-4444-4444-444444444455",
  e1972h: "44444444-4444-4444-4444-444444444456",
  e1973: "44444444-4444-4444-4444-444444444457",
  e1975w: "44444444-4444-4444-4444-444444444458",
  e1975h: "44444444-4444-4444-4444-444444444459",
};

const IMG = {
  hcm: "https://upload.wikimedia.org/wikipedia/commons/1/1c/Ho_Chi_Minh_1946.jpg",
  nharong: "https://upload.wikimedia.org/wikipedia/commons/b/b4/Ben_Nha_Rong_3.JPG",
  giapho: "https://upload.wikimedia.org/wikipedia/commons/6/6e/Giap-Ho.jpg",
  thaidochoc: "https://upload.wikimedia.org/wikipedia/commons/0/02/Nguy%E1%BB%85n_Th%C3%A1i_H%E1%BB%8Dc.jpg",
  badinh:
    "https://upload.wikimedia.org/wikipedia/commons/8/8a/Pr%C3%A9sident_Ho-chi-Minh_lit_la_Proclamation-d%27ind%C3%A9pendance_sur_la_place_Ba-dinh_le_2nd_Sep_1945.jpg",
  caobang: "https://upload.wikimedia.org/wikipedia/commons/8/85/Batalla_de_Cao_Bang.jpg",
  dbpWin: "https://upload.wikimedia.org/wikipedia/commons/a/ae/Victory_in_Battle_of_Dien_Bien_Phu.jpg",
  dbpVm: "https://upload.wikimedia.org/wikipedia/commons/6/6d/Vietminh_a_Dien_Bien_Phu.jpg",
  trail: "https://upload.wikimedia.org/wikipedia/commons/a/af/Ho_Chi_Minh_Trail_%28Colorized%29.jpg",
  paris:
    "https://upload.wikimedia.org/wikipedia/commons/c/c5/Vietnam_peace_agreement_signing%2C_27580141%2C_new.jpg",
  dongkhoi: "https://upload.wikimedia.org/wikipedia/commons/5/5e/Nha_truyen_thong_Dong_Khoi.JPG",
  cuchi:
    "https://upload.wikimedia.org/wikipedia/commons/9/9c/Cu_Chi_Viet_Cong_Tunnels_%2810037480784%29.jpg",
  surrender:
    "https://upload.wikimedia.org/wikipedia/commons/4/4d/Surrender_letter_of_Duong_Van_Minh.JPG",
  // Fallbacks when rarer Commons hashes change — reuse strong verified images
  fallbackHcm: "https://upload.wikimedia.org/wikipedia/commons/1/1c/Ho_Chi_Minh_1946.jpg",
  fallbackDbp: "https://upload.wikimedia.org/wikipedia/commons/a/ae/Victory_in_Battle_of_Dien_Bien_Phu.jpg",
};

// Prefer verified uploads; use Special:FilePath only via known hashes. Uncertain paths → verified fallbacks.
const cover = {
  [E.e1890]: IMG.hcm,
  [E.e1911]: IMG.nharong,
  [E.e1919]: IMG.hcm,
  [E.e1930d]: IMG.hcm,
  [E.e1930y]: IMG.thaidochoc,
  [E.e1941p]: IMG.giapho,
  [E.e1941v]: IMG.giapho,
  [E.e1944]: IMG.giapho,
  [E.e1945a]: IMG.giapho,
  [E.e1945t]: IMG.badinh,
  [E.e1945n]: IMG.nharong,
  [E.e1950]: IMG.caobang,
  [E.e1954d]: IMG.dbpWin,
  [E.e1954g]: IMG.dbpVm,
  [E.e1954h]: IMG.hcm,
  [E.e1960d]: IMG.fallbackDbp,
  [E.e1960m]: IMG.fallbackDbp,
  [E.e1960c]: IMG.trail,
  [E.e1968]: IMG.dbpVm,
  [E.e1965t]: IMG.trail,
  [E.e1972q]: IMG.trail,
  [E.e1972h]: IMG.hcm,
  [E.e1973]: IMG.paris,
  [E.e1975w]: IMG.dbpWin,
  [E.e1975h]: IMG.dbpWin,
};

const ts = "2024-01-04T07:00:00+07:00";

function article(
  id,
  title,
  slug,
  excerpt,
  paragraphs,
  imageUrl,
  historicalEventId,
  communityEventId,
  tagIds,
  { featured = false, featuredOrder = 0, views = 200 } = {}
) {
  const content = paragraphs.join("\n\n");
  return {
    Id: id,
    AuthorId: ADMIN,
    Title: title,
    Slug: slug,
    Excerpt: excerpt,
    Content: content,
    ImageUrl: imageUrl,
    HistoricalEventId: historicalEventId,
    CommunityEventId: communityEventId,
    Status: "published",
    IsFeatured: featured,
    FeaturedOrder: featuredOrder,
    ViewCount: views,
    PublishedAt: ts,
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
    _tagIds: tagIds,
  };
}

function event(id, periodId, regionId, title, slug, years, overview, context, keyDev, views = 120) {
  return {
    Id: id,
    PeriodId: periodId,
    RegionId: regionId,
    Title: title,
    Slug: slug,
    Overview: overview,
    HistoricalContext: context,
    KeyDevelopments: keyDev,
    ImageUrl: cover[id] ?? IMG.hcm,
    YearStart: years[0],
    YearEnd: years[1] ?? years[0],
    Status: "published",
    ViewCount: views,
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  };
}

const historicalEvents = [
  event(
    E.e1890,
    P.p1,
    R.nghean,
    "Ngày sinh Chủ tịch Hồ Chí Minh",
    "ngay-sinh-chu-tich-ho-chi-minh-1890",
    [1890],
    "Ngày 19/5/1890, tại làng Sen (Kim Liên, Nam Đàn, Nghệ An), Nguyễn Sinh Cung — sau là Chủ tịch Hồ Chí Minh — ra đời.",
    "Sự kiện mở đầu khung lịch sử số 1890–1975 của cổng thông tin CCB, gắn với hành trình cách mạng dân tộc thế kỷ XX.",
    "Sinh tại Nghệ An; sau đổi tên Nguyễn Tất Thành, Nguyễn Ái Quốc, Hồ Chí Minh.",
    980
  ),
  event(
    E.e1911,
    P.p1,
    R.tphcm,
    "Bến Nhà Rồng — ra đi tìm đường cứu nước",
    "ben-nha-rong-1911",
    [1911],
    "Ngày 5/6/1911, Nguyễn Tất Thành rời Bến Nhà Rồng (Sài Gòn) trên tàu Amiral Latouche-Tréville, bắt đầu hành trình tìm đường cứu nước.",
    "Đây là bước ngoặt cá nhân gắn với phong trào giải phóng dân tộc Việt Nam thời thuộc địa.",
    "Rời Tổ quốc từ Bến Nhà Rồng; sau hoạt động tại Pháp, Liên Xô, Trung Quốc…",
    850
  ),
  event(
    E.e1919,
    P.p1,
    R.hanoi,
    "Bản yêu sách của nhân dân An Nam (1919)",
    "ban-yeu-sach-an-nam-1919",
    [1919],
    "Năm 1919, Nguyễn Ái Quốc gửi Bản yêu sách của nhân dân An Nam tới Hội nghị Versailles, đòi quyền tự quyết dân tộc.",
    "Sự kiện phản ánh tư tưởng dân tộc trong bối cảnh hòa bình sau Chiến tranh thế giới thứ nhất.",
    "Yêu sách gửi các cường quốc tại Paris; mở rộng ảnh hưởng chính trị của phong trào yêu nước.",
    420
  ),
  event(
    E.e1930d,
    P.p1,
    R.vietnam,
    "Thành lập Đảng Cộng sản Việt Nam",
    "thanh-lap-dang-cong-san-viet-nam-1930",
    [1930],
    "Ngày 3/2/1930, Đảng Cộng sản Việt Nam được thành lập, chấm dứt thời kỳ khủng hoảng đường lối cứu nước.",
    "Đảng trở thành lực lượng lãnh đạo cách mạng Việt Nam trong các giai đoạn tiếp theo.",
    "Hợp nhất các tổ chức cộng sản; lấy ngày 3/2 làm ngày thành lập Đảng.",
    1100
  ),
  event(
    E.e1930y,
    P.p1,
    R.yenbai,
    "Khởi nghĩa Yên Bái 1930",
    "khoi-nghia-yen-bai-1930",
    [1930],
    "Tháng 2/1930, Việt Nam Quốc dân Đảng phát động khởi nghĩa Yên Bái chống thực dân Pháp.",
    "Cuộc khởi nghĩa thất bại nhưng để lại dấu ấn trong phong trào dân tộc tư sản yêu nước.",
    "Nguyễn Thái Học và đồng chí lãnh đạo; sau thất bại nhiều nghĩa sĩ bị xử tử.",
    510
  ),
  event(
    E.e1941p,
    P.p1,
    R.caobang,
    "Nguyễn Ái Quốc về nước tại Pác Bó",
    "nguyen-ai-quoc-ve-nuoc-pac-bo-1941",
    [1941],
    "Ngày 28/1/1941, Nguyễn Ái Quốc về nước tại Pác Bó (Cao Bằng) trực tiếp lãnh đạo cách mạng.",
    "Cao Bằng trở thành căn cứ địa quan trọng chuẩn bị khởi nghĩa.",
    "Về nước sau hơn 30 năm hoạt động hải ngoại; xây dựng căn cứ Pác Bó.",
    760
  ),
  event(
    E.e1941v,
    P.p1,
    R.caobang,
    "Hội nghị Trung ương 8 — thành lập Việt Minh",
    "hoi-nghi-trung-uong-8-viet-minh-1941",
    [1941],
    "Tháng 5/1941, Hội nghị Trung ương 8 tại Pác Bó quyết định thành lập Mặt trận Việt Minh.",
    "Việt Minh tập hợp lực lượng toàn dân chống Pháp – Nhật, chuẩn bị khởi nghĩa giành chính quyền.",
    "Thành lập Việt Minh 19/5/1941; đẩy mạnh xây dựng lực lượng vũ trang.",
    800
  ),
  event(
    E.e1944,
    P.p1,
    R.caobang,
    "Thành lập Đội Việt Nam Tuyên truyền Giải phóng quân",
    "doi-viet-nam-tuyen-truyen-giai-phong-quan-1944",
    [1944],
    "Ngày 22/12/1944, Đội Việt Nam Tuyên truyền Giải phóng quân thành lập tại Cao Bằng — tiền thân Quân đội nhân dân Việt Nam.",
    "Đội gồm 34 chiến sĩ do Võ Nguyên Giáp chỉ huy, đánh thắng trận đầu Phai Khắt, Nà Ngần.",
    "22/12 trở thành Ngày thành lập Quân đội nhân dân Việt Nam.",
    920
  ),
  event(
    E.e1945a,
    P.p1,
    R.hanoi,
    "Cách mạng Tháng Tám 1945",
    "cach-mang-thang-tam-1945",
    [1945],
    "Tháng 8/1945, Tổng khởi nghĩa Cách mạng Tháng Tám thành công trên cả nước.",
    "Chính quyền thuộc địa – phát xít sụp đổ; điều kiện ra đời nước Việt Nam Dân chủ Cộng hòa.",
    "Khởi nghĩa lan rộng từ Hà Nội; Bảo Đại thoái vị cuối tháng 8.",
    1400
  ),
  event(
    E.e1945t,
    P.p1,
    R.badinh,
    "Tuyên ngôn Độc lập 2/9/1945",
    "tuyen-ngon-doc-lap-1945",
    [1945],
    "Ngày 2/9/1945, tại Quảng trường Ba Đình, Hồ Chí Minh đọc Tuyên ngôn Độc lập, khai sinh nước Việt Nam Dân chủ Cộng hòa.",
    "Sự kiện khẳng định nền độc lập dân tộc sau gần một thế kỷ thực dân đô hộ.",
    "Tuyên ngôn đọc trước hàng vạn đồng bào; Nhà nước VNDCCH ra đời.",
    2100
  ),
  event(
    E.e1945n,
    P.p2,
    R.tphcm,
    "Nam Bộ kháng chiến (23/9/1945)",
    "nam-bo-khang-chien-1945",
    [1945],
    "Ngày 23/9/1945, quân Pháp trở lại Sài Gòn; nhân dân Nam Bộ đứng lên kháng chiến.",
    "Mở đầu cuộc kháng chiến toàn quốc chống thực dân Pháp xâm lược lần hai.",
    "Khẩu hiệu Nam Bộ kháng chiến vang dậy; chiến sự lan rộng miền Nam.",
    640
  ),
  event(
    E.e1950,
    P.p2,
    R.caobang,
    "Chiến dịch Biên giới Thu–Đông 1950",
    "chien-dich-bien-gioi-1950",
    [1950],
    "Thu–Đông 1950, quân ta mở Chiến dịch Biên giới, phá thế bao vây Việt Bắc, thông tuyến biên giới Việt–Trung.",
    "Chiến dịch (Lê Hồng Phong II) đánh Đông Khê, Cao Bằng, RC4 — bước ngoặt chiến lược kháng chiến chống Pháp.",
    "Mở thông viện trợ; tạo thế chủ động tiến công.",
    880
  ),
  event(
    E.e1954d,
    P.p2,
    R.dienbien,
    "Chiến thắng Điện Biên Phủ",
    "chien-thang-dien-bien-phu-1954",
    [1954],
    "Từ 13/3 đến 7/5/1954, dưới sự chỉ huy của Đại tướng Võ Nguyên Giáp, quân và dân ta toàn thắng tại Điện Biên Phủ.",
    "Thắng lợi buộc Pháp ngồi vào bàn đàm phán Genève; chấn động dư luận thế giới.",
    "Him Lam mở màn; 17h30 ngày 7/5 tập đoàn cứ điểm đầu hàng; lá cờ Quyết chiến Quyết thắng tung bay.",
    3200
  ),
  event(
    E.e1954g,
    P.p2,
    R.vietnam,
    "Hiệp định Genève 1954",
    "hiep-dinh-geneve-1954",
    [1954],
    "Ngày 21/7/1954, Hiệp định Genève về đình chỉ chiến sự ở Đông Dương được ký kết.",
    "Pháp rút quân; Việt Nam tạm thời chia cắt tại vĩ tuyến 17.",
    "Công nhận độc lập, chủ quyền các nước Đông Dương; ấn định tuyến tạm thời.",
    950
  ),
  event(
    E.e1954h,
    P.p2,
    R.hanoi,
    "Giải phóng Thủ đô Hà Nội (10/10/1954)",
    "giai-phong-thu-do-1954",
    [1954],
    "Ngày 10/10/1954, quân ta tiếp quản Thủ đô Hà Nội sau 9 năm kháng chiến.",
    "Miền Bắc bắt đầu giai đoạn xây dựng, trở thành hậu phương lớn.",
    "Lễ tiếp quản Thủ đô; nhân dân Hà Nội đón bộ đội về.",
    700
  ),
  event(
    E.e1960d,
    P.p3,
    R.bentre,
    "Phong trào Đồng Khởi",
    "phong-trao-dong-khoi-1960",
    [1960],
    "Năm 1960, phong trào Đồng Khởi bùng nổ tại Bến Tre và lan rộng miền Nam.",
    "Đánh dấu bước ngoặt phong trào cách mạng miền Nam chống chính quyền Ngô Đình Diệm.",
    "Nguyễn Thị Định và lực lượng địa phương đóng vai trò quan trọng tại Bến Tre.",
    860
  ),
  event(
    E.e1960m,
    P.p3,
    R.bentre,
    "Thành lập Mặt trận Dân tộc Giải phóng miền Nam",
    "mat-tran-dan-toc-giai-phong-1960",
    [1960],
    "Ngày 20/12/1960, Mặt trận Dân tộc Giải phóng miền Nam Việt Nam được thành lập.",
    "Tập hợp lực lượng yêu nước miền Nam trong kháng chiến chống Mỹ, cứu nước.",
    "Ra đời sau cao trào Đồng Khởi; lãnh đạo đấu tranh chính trị – vũ trang.",
    780
  ),
  event(
    E.e1960c,
    P.p3,
    R.cuchi,
    "Địa đạo Củ Chi",
    "dia-dao-cu-chi",
    [1960, 1975],
    "Hệ thống địa đạo Củ Chi là căn cứ cách mạng sát Sài Gòn, gắn với nhiều chiến dịch lớn.",
    "Địa đạo thể hiện nghệ thuật chiến tranh nhân dân và ý chí bám trụ của quân dân miền Nam.",
    "Được bảo tồn thành di tích; liên quan chuẩn bị Tổng tiến công Tết Mậu Thân.",
    990
  ),
  event(
    E.e1968,
    P.p3,
    R.tphcm,
    "Tổng tiến công và nổi dậy Tết Mậu Thân 1968",
    "tet-mau-than-1968",
    [1968],
    "Đầu năm 1968, cuộc Tổng tiến công và nổi dậy Tết Mậu Thân diễn ra trên khắp miền Nam.",
    "Tạo bước ngoặt chiến lược, tác động mạnh dư luận Mỹ và tiến trình đàm phán.",
    "Tấn công đô thị; buộc Mỹ điều chỉnh chiến lược chiến tranh.",
    1700
  ),
  event(
    E.e1965t,
    P.p3,
    R.truongson,
    "Đường Trường Sơn — Đường Hồ Chí Minh",
    "duong-truong-son-ho-chi-minh",
    [1959, 1975],
    "Đường Trường Sơn (Đường Hồ Chí Minh) là huyết mạch vận tải chiến lược Bắc–Nam.",
    "Đoàn 559 và lực lượng vận tải vượt bom đạn giữ mạch máu tiếp tế cho chiến trường miền Nam.",
    "Mở từ cuối thập niên 1950; phát triển thành hệ thống đường phức hợp.",
    1200
  ),
  event(
    E.e1972q,
    P.p3,
    R.quangtri,
    "Tiến công chiến lược Xuân–Hè 1972",
    "tien-cong-xuan-he-1972",
    [1972],
    "Năm 1972, ta mở cuộc tiến công chiến lược Xuân–Hè, hướng chủ yếu Quảng Trị.",
    "Đánh mạnh vào chiến lược Việt Nam hóa chiến tranh của Mỹ.",
    "Giành và kiểm soát nhiều địa bàn quan trọng miền Trung.",
    610
  ),
  event(
    E.e1972h,
    P.p3,
    R.hanoi,
    "12 ngày đêm Hà Nội — Điện Biên Phủ trên không",
    "dien-bien-phu-tren-khong-1972",
    [1972],
    "Tháng 12/1972, quân và dân miền Bắc đánh bại cuộc tập kích chiến lược B-52 của Mỹ.",
    "Chiến thắng buộc Mỹ trở lại đàm phán nghiêm túc tại Paris.",
    "Phòng không – không quân và nhân dân Thủ đô lập chiến công.",
    1500
  ),
  event(
    E.e1973,
    P.p3,
    R.vietnam,
    "Hiệp định Paris 1973",
    "hiep-dinh-paris-1973",
    [1973],
    "Ngày 27/1/1973, Hiệp định Paris về chấm dứt chiến tranh, lập lại hòa bình ở Việt Nam được ký kết.",
    "Mỹ rút quân; tạo thuận lợi chiến lược cho giải phóng miền Nam.",
    "Bốn bên ký kết; Mỹ cam kết rút hết quân viễn chinh.",
    1000
  ),
  event(
    E.e1975w,
    P.p3,
    R.quangtri,
    "Chiến dịch Tây Nguyên – Huế – Đà Nẵng 1975",
    "chien-dich-tay-nguyen-hue-da-nang-1975",
    [1975],
    "Xuân 1975, các chiến dịch Tây Nguyên rồi Huế–Đà Nẵng giải phóng miền Trung, mở đường cho tổng tiến công.",
    "Tạo thế bao vây chiến lược tiến về Sài Gòn.",
    "Buôn Ma Thuột; liên tiếp giải phóng các tỉnh miền Trung.",
    890
  ),
  event(
    E.e1975h,
    P.p3,
    R.tphcm,
    "Chiến dịch Hồ Chí Minh — Đại thắng mùa Xuân 1975",
    "chien-dich-ho-chi-minh-1975",
    [1975],
    "Từ 26/4 đến 30/4/1975, Chiến dịch Hồ Chí Minh toàn thắng; miền Nam hoàn toàn giải phóng.",
    "Kết thúc cuộc kháng chiến chống Mỹ, cứu nước; đất nước thống nhất.",
    "Mệnh lệnh Thần tốc, táo bạo; 30/4 chính quyền Sài Gòn đầu hàng.",
    3500
  ),
];

const historicalPeriods = [
  {
    Id: P.p1,
    Name: "Hình thành phong trào và chuẩn bị cách mạng",
    YearStart: 1890,
    YearEnd: 1945,
    Description: "Từ ngày sinh Chủ tịch Hồ Chí Minh đến Cách mạng Tháng Tám và Tuyên ngôn Độc lập.",
  },
  {
    Id: P.p2,
    Name: "Kháng chiến chống thực dân Pháp",
    YearStart: 1945,
    YearEnd: 1954,
    Description: "Từ Nam Bộ kháng chiến đến Chiến thắng Điện Biên Phủ và Hiệp định Genève.",
  },
  {
    Id: P.p3,
    Name: "Xây dựng miền Bắc và kháng chiến chống Mỹ, cứu nước",
    YearStart: 1954,
    YearEnd: 1975,
    Description: "Từ sau Genève đến Đại thắng mùa Xuân 1975, thống nhất đất nước.",
  },
];

const regions = [
  { Id: R.vietnam, Name: "Việt Nam", Type: "province", Coordinates: "16.0,108.0", ParentId: null },
  { Id: R.hanoi, Name: "Hà Nội", Type: "province", Coordinates: "21.0285,105.8542", ParentId: R.vietnam },
  { Id: R.badinh, Name: "Ba Đình", Type: "battlefield", Coordinates: "21.0370,105.8342", ParentId: R.hanoi },
  { Id: R.dienbien, Name: "Điện Biên", Type: "province", Coordinates: "21.3860,103.0160", ParentId: R.vietnam },
  { Id: R.muongthanh, Name: "Mường Thanh (Điện Biên Phủ)", Type: "battlefield", Coordinates: "21.3867,103.0160", ParentId: R.dienbien },
  { Id: R.tphcm, Name: "Thành phố Hồ Chí Minh", Type: "province", Coordinates: "10.8231,106.6297", ParentId: R.vietnam },
  { Id: R.cuchi, Name: "Củ Chi", Type: "battlefield", Coordinates: "11.0060,106.5140", ParentId: R.tphcm },
  { Id: R.thanhhoa, Name: "Thanh Hóa", Type: "province", Coordinates: "19.8067,105.7852", ParentId: R.vietnam },
  { Id: R.caobang, Name: "Cao Bằng", Type: "province", Coordinates: "22.6663,106.2630", ParentId: R.vietnam },
  { Id: R.langson, Name: "Lạng Sơn", Type: "province", Coordinates: "21.8530,106.7610", ParentId: R.vietnam },
  { Id: R.yenbai, Name: "Yên Bái", Type: "province", Coordinates: "21.7050,104.8700", ParentId: R.vietnam },
  { Id: R.bentre, Name: "Bến Tre", Type: "province", Coordinates: "10.2433,106.3756", ParentId: R.vietnam },
  { Id: R.quangtri, Name: "Quảng Trị", Type: "province", Coordinates: "16.7500,107.2000", ParentId: R.vietnam },
  { Id: R.nghean, Name: "Nghệ An", Type: "province", Coordinates: "19.2342,104.9200", ParentId: R.vietnam },
  { Id: R.truongson, Name: "Trường Sơn / Đường Hồ Chí Minh", Type: "battlefield", Coordinates: "16.5000,106.5000", ParentId: R.vietnam },
];

const militaryUnits = [
  { Id: U.vnttgpq, Name: "Đội Việt Nam Tuyên truyền Giải phóng quân", Code: "VNTTGPQ-1944", Description: "Tiền thân Quân đội nhân dân Việt Nam, thành lập 22/12/1944 tại Cao Bằng.", CreatedAt: ts, RegionId: R.caobang },
  { Id: U.d312, Name: "Đại đoàn / Sư đoàn 312 (Chiến thắng)", Code: "DD-312", Description: "Đơn vị chủ công Him Lam và tham gia kết thúc chiến dịch Điện Biên Phủ.", CreatedAt: ts, RegionId: R.dienbien },
  { Id: U.t141, Name: "Trung đoàn 141", Code: "TR-141", Description: "Thuộc Đại đoàn 312; tham gia Him Lam; liên quan chiến công Phan Đình Giót.", CreatedAt: ts, RegionId: R.dienbien },
  { Id: U.t209, Name: "Trung đoàn 209", Code: "TR-209", Description: "Thuộc Đại đoàn 312; tham gia chiến dịch Điện Biên Phủ.", CreatedAt: ts, RegionId: R.dienbien },
  { Id: U.d308, Name: "Đại đoàn 308 (Quân tiên phong)", Code: "DD-308", Description: "Một trong năm đại đoàn tham gia chiến dịch Điện Biên Phủ.", CreatedAt: ts, RegionId: R.dienbien },
  { Id: U.d304, Name: "Đại đoàn 304 (Vinh Quang)", Code: "DD-304", Description: "Đại đoàn tham gia chiến dịch Điện Biên Phủ.", CreatedAt: ts, RegionId: R.dienbien },
  { Id: U.d316, Name: "Đại đoàn 316 (Việt Bắc)", Code: "DD-316", Description: "Đại đoàn tham gia chiến dịch Điện Biên Phủ.", CreatedAt: ts, RegionId: R.dienbien },
  { Id: U.d351, Name: "Đại đoàn Công pháo 351", Code: "DD-351", Description: "Lực lượng pháo binh chủ lực trong chiến dịch Điện Biên Phủ.", CreatedAt: ts, RegionId: R.dienbien },
];

const tags = [
  { Id: T.khangchien, Name: "Kháng chiến", Type: "topic", Slug: "khang-chien" },
  { Id: T.dbp, Name: "Điện Biên Phủ", Type: "topic", Slug: "dien-bien-phu" },
  { Id: T.cmt8, Name: "Cách mạng Tháng Tám", Type: "period", Slug: "cach-mang-thang-tam" },
  { Id: T.thongnhat, Name: "Thống nhất", Type: "topic", Slug: "thong-nhat" },
  { Id: T.vietminh, Name: "Việt Minh", Type: "topic", Slug: "viet-minh" },
  { Id: T.maithan, Name: "Tết Mậu Thân", Type: "topic", Slug: "tet-mau-than" },
  { Id: T.truongson, Name: "Trường Sơn", Type: "location", Slug: "truong-son" },
  { Id: T.ccb, Name: "Cựu chiến binh", Type: "topic", Slug: "cuu-chien-binh" },
  { Id: T.diadanh, Name: "Địa danh lịch sử", Type: "location", Slug: "dia-danh-lich-su" },
];

const veterans = [
  {
    Id: V.truong,
    UserId: VETERAN_USER,
    FullName: "Bế Xuân Trường",
    BirthYear: 1957,
    DeathYear: null,
    Hometown: "Cao Bằng",
    Achievements:
      "Thượng tướng Bế Xuân Trường (sinh 1957, quê Cao Bằng) — Chủ tịch Hội Cựu chiến binh Việt Nam (từ 12/2022), nguyên Thứ trưởng Bộ Quốc phòng. Trên 45 năm phục vụ trong Quân đội nhân dân, từng giữ nhiều trọng trách chỉ huy, tham mưu và công tác chính trị. Là hội viên CCB đang công tác, ông thường xuyên gặp gỡ, động viên cựu chiến binh và thế hệ trẻ, nhấn mạnh giá trị đoàn kết, tinh thần chiến đấu và trách nhiệm xây dựng Tổ quốc trong thời kỳ mới.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.giap,
    UserId: null,
    FullName: "Võ Nguyên Giáp",
    BirthYear: 1911,
    DeathYear: 2013,
    Hometown: "Quảng Bình",
    Achievements:
      "Đại tướng, Tổng Tư lệnh Quân đội nhân dân Việt Nam; chỉ huy chiến dịch Điện Biên Phủ và nhiều chiến dịch quyết định.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.giot,
    UserId: null,
    FullName: "Phan Đình Giót",
    BirthYear: 1922,
    DeathYear: 1954,
    Hometown: "Hà Tĩnh",
    Achievements: "Anh hùng LLVTND; Trung đoàn 141, Đại đoàn 312; hy sinh tại Điện Biên Phủ (13/3/1954).",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.dinh,
    UserId: null,
    FullName: "Nguyễn Thị Định",
    BirthYear: 1920,
    DeathYear: 1992,
    Hometown: "Bến Tre",
    Achievements: "Nữ tướng đầu tiên của QĐNDVN; lãnh đạo phong trào Đồng Khởi tại Bến Tre.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.thai,
    UserId: null,
    FullName: "Hoàng Văn Thái",
    BirthYear: 1915,
    DeathYear: 1986,
    Hometown: "Thái Bình",
    Achievements: "Đại tướng; Tổng Tham mưu trưởng; Tham mưu trưởng chiến dịch Điện Biên Phủ.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.troi,
    UserId: null,
    FullName: "Nguyễn Văn Trỗi",
    BirthYear: 1940,
    DeathYear: 1964,
    Hometown: "Quảng Nam",
    Achievements: "Anh hùng LLVTND; chiến sĩ biệt động Sài Gòn; hy sinh năm 1964.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.tan,
    UserId: null,
    FullName: "Lê Trọng Tấn",
    BirthYear: 1914,
    DeathYear: 1986,
    Hometown: "Hà Tây",
    Achievements: "Đại tướng; Đại đoàn trưởng Đại đoàn 312 trong chiến dịch Điện Biên Phủ.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.dan,
    UserId: null,
    FullName: "Bế Văn Đàn",
    BirthYear: 1931,
    DeathYear: 1953,
    Hometown: "Cao Bằng",
    Achievements: "Anh hùng LLVTND; tấm gương quên mình vì đồng đội trong kháng chiến chống Pháp.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.dien,
    UserId: null,
    FullName: "Tô Vĩnh Diện",
    BirthYear: 1924,
    DeathYear: 1954,
    Hometown: "Thanh Hóa",
    Achievements: "Anh hùng LLVTND; cứu pháo trong chiến dịch Điện Biên Phủ.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: V.songhao,
    UserId: null,
    FullName: "Song Hào",
    BirthYear: 1917,
    DeathYear: 2004,
    Hometown: "Nam Định",
    Achievements: "Thượng tướng; Chủ nhiệm Tổng cục Chính trị; Chủ tịch Ban Chấp hành Trung ương lâm thời Hội CCB Việt Nam.",
    Status: "active",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
];

const serviceHistories = [
  {
    Id: "99999999-0000-0000-0000-000000000001",
    VeteranId: V.truong,
    UnitId: null,
    RegionId: R.caobang,
    PeriodId: P.p3,
    StartYear: 1975,
    EndYear: 1985,
    RoleTitle: "Sĩ quan trẻ — chiến trường Tây Nam",
    Note: "Nhập ngũ sau ngày giải phóng miền Nam; công tác tại khu vực biên giới Tây Nam và các đơn vị quân đội địa phương.",
  },
  {
    Id: "99999999-0000-0000-0000-00000000000c",
    VeteranId: V.truong,
    UnitId: null,
    RegionId: R.hanoi,
    PeriodId: P.p3,
    StartYear: 1985,
    EndYear: 2015,
    RoleTitle: "Cán bộ chỉ huy, tham mưu Bộ Tổng tham mưu",
    Note: "Giữ nhiều vị trí chỉ huy, tham mưu tại các cơ quan trung ương Quân đội; tham gia xây dựng lực lượng vũ trang thời bình.",
  },
  {
    Id: "99999999-0000-0000-0000-00000000000d",
    VeteranId: V.truong,
    UnitId: null,
    RegionId: R.hanoi,
    PeriodId: P.p3,
    StartYear: 2015,
    EndYear: 2022,
    RoleTitle: "Thứ trưởng Bộ Quốc phòng",
    Note: "Phụ trách nhiều mảng công tác quân sự, quốc phòng và hội nhập; gắn bó với phong trào CCB toàn quốc.",
  },
  {
    Id: "99999999-0000-0000-0000-00000000000e",
    VeteranId: V.truong,
    UnitId: null,
    RegionId: R.hanoi,
    PeriodId: P.p3,
    StartYear: 2022,
    EndYear: null,
    RoleTitle: "Chủ tịch Hội Cựu chiến binh Việt Nam",
    Note: "Đại diện hội viên CCB cả nước; triển khai chương trình tri ân, hỗ trợ đời sống và giáo dục truyền thống cho thế hệ trẻ.",
  },
  { Id: "99999999-0000-0000-0000-000000000002", VeteranId: V.giap, UnitId: U.vnttgpq, RegionId: R.caobang, PeriodId: P.p1, StartYear: 1944, EndYear: 1945, RoleTitle: "Chỉ huy Đội VNTTGPQ", Note: "Thành lập và chỉ huy đội quân chủ lực đầu tiên." },
  { Id: "99999999-0000-0000-0000-000000000003", VeteranId: V.giap, UnitId: U.d312, RegionId: R.dienbien, PeriodId: P.p2, StartYear: 1953, EndYear: 1954, RoleTitle: "Tổng Tư lệnh chiến dịch Điện Biên Phủ", Note: "Chỉ huy chiến dịch Điện Biên Phủ 1954." },
  { Id: "99999999-0000-0000-0000-000000000004", VeteranId: V.giot, UnitId: U.t141, RegionId: R.dienbien, PeriodId: P.p2, StartYear: 1953, EndYear: 1954, RoleTitle: "Tiểu đội phó bộ binh", Note: "Hy sinh tại Điện Biên Phủ, Trung đoàn 141." },
  { Id: "99999999-0000-0000-0000-000000000005", VeteranId: V.dinh, UnitId: null, RegionId: R.bentre, PeriodId: P.p3, StartYear: 1960, EndYear: 1975, RoleTitle: "Lãnh đạo phong trào Đồng Khởi / MTDTGP", Note: "Bến Tre và lực lượng giải phóng miền Nam." },
  { Id: "99999999-0000-0000-0000-000000000006", VeteranId: V.thai, UnitId: U.d312, RegionId: R.dienbien, PeriodId: P.p2, StartYear: 1953, EndYear: 1954, RoleTitle: "Tham mưu trưởng chiến dịch", Note: "Tham mưu chiến dịch Điện Biên Phủ." },
  { Id: "99999999-0000-0000-0000-000000000007", VeteranId: V.troi, UnitId: null, RegionId: R.tphcm, PeriodId: P.p3, StartYear: 1963, EndYear: 1964, RoleTitle: "Chiến sĩ biệt động", Note: "Biệt động Sài Gòn." },
  { Id: "99999999-0000-0000-0000-000000000008", VeteranId: V.tan, UnitId: U.d312, RegionId: R.dienbien, PeriodId: P.p2, StartYear: 1953, EndYear: 1954, RoleTitle: "Đại đoàn trưởng Đại đoàn 312", Note: "ĐBP 1954." },
  { Id: "99999999-0000-0000-0000-000000000009", VeteranId: V.dan, UnitId: null, RegionId: R.caobang, PeriodId: P.p2, StartYear: 1950, EndYear: 1953, RoleTitle: "Chiến sĩ", Note: "Anh hùng LLVT thời kỳ chống Pháp." },
  { Id: "99999999-0000-0000-0000-00000000000a", VeteranId: V.dien, UnitId: U.d351, RegionId: R.dienbien, PeriodId: P.p2, StartYear: 1953, EndYear: 1954, RoleTitle: "Pháo binh", Note: "Cứu pháo Điện Biên Phủ." },
  { Id: "99999999-0000-0000-0000-00000000000b", VeteranId: V.songhao, UnitId: null, RegionId: R.hanoi, PeriodId: P.p3, StartYear: 1954, EndYear: 1975, RoleTitle: "Cán bộ chính trị quân đội", Note: "Công tác chính trị QĐNDVN." },
];

const figures = [
  { Id: "dddddddd-0000-0000-0000-000000000001", HistoricalEventId: E.e1890, VeteranId: null, Name: "Hồ Chí Minh", Biography: "Chủ tịch nước Việt Nam Dân chủ Cộng hòa; lãnh tụ cách mạng Việt Nam.", RoleInEvent: "Nhân vật trung tâm của khung lịch sử 1890–1975", ImageUrl: IMG.hcm, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000002", HistoricalEventId: E.e1911, VeteranId: null, Name: "Nguyễn Tất Thành", Biography: "Tên thời kỳ thanh niên của Chủ tịch Hồ Chí Minh khi ra đi tìm đường cứu nước.", RoleInEvent: "Người ra đi từ Bến Nhà Rồng năm 1911", ImageUrl: IMG.nharong, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000003", HistoricalEventId: E.e1930y, VeteranId: null, Name: "Nguyễn Thái Học", Biography: "Lãnh tụ Việt Nam Quốc dân Đảng; chỉ huy khởi nghĩa Yên Bái.", RoleInEvent: "Lãnh đạo khởi nghĩa Yên Bái", ImageUrl: IMG.thaidochoc, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000004", HistoricalEventId: E.e1954d, VeteranId: V.giap, Name: "Võ Nguyên Giáp", Biography: "Tổng Tư lệnh chiến dịch Điện Biên Phủ.", RoleInEvent: "Tư lệnh chiến dịch", ImageUrl: IMG.giapho, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000005", HistoricalEventId: E.e1954d, VeteranId: V.giot, Name: "Phan Đình Giót", Biography: "Anh hùng LLVTND hy sinh tại Điện Biên Phủ.", RoleInEvent: "Chiến sĩ Trung đoàn 141", ImageUrl: IMG.dbpVm, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000006", HistoricalEventId: E.e1960d, VeteranId: V.dinh, Name: "Nguyễn Thị Định", Biography: "Nữ tướng; lãnh đạo Đồng Khởi Bến Tre.", RoleInEvent: "Lãnh đạo phong trào Đồng Khởi", ImageUrl: IMG.fallbackDbp, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000007", HistoricalEventId: E.e1944, VeteranId: V.giap, Name: "Võ Nguyên Giáp", Biography: "Chỉ huy Đội Việt Nam Tuyên truyền Giải phóng quân.", RoleInEvent: "Chỉ huy đội", ImageUrl: IMG.giapho, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000008", HistoricalEventId: E.e1954d, VeteranId: V.thai, Name: "Hoàng Văn Thái", Biography: "Tham mưu trưởng chiến dịch Điện Biên Phủ.", RoleInEvent: "Tham mưu trưởng", ImageUrl: IMG.dbpWin, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000009", HistoricalEventId: E.e1975h, VeteranId: V.giap, Name: "Võ Nguyên Giáp", Biography: "Tổng Tư lệnh ra mệnh lệnh thần tốc trong Chiến dịch Hồ Chí Minh.", RoleInEvent: "Tổng Tư lệnh", ImageUrl: IMG.giapho, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-00000000000a", HistoricalEventId: E.e1945t, VeteranId: null, Name: "Hồ Chí Minh", Biography: "Đọc Tuyên ngôn Độc lập tại Ba Đình.", RoleInEvent: "Chủ tịch Chính phủ lâm thời", ImageUrl: IMG.badinh, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-00000000000b", HistoricalEventId: E.e1941p, VeteranId: null, Name: "Nguyễn Ái Quốc", Biography: "Lãnh tụ cách mạng Việt Nam trở về nước sau hơn 30 năm hoạt động hải ngoại.", RoleInEvent: "Người về nước tại Pác Bó", ImageUrl: IMG.hcm, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-00000000000c", HistoricalEventId: E.e1945a, VeteranId: null, Name: "Hồ Chí Minh", Biography: "Lãnh đạo Tổng khởi nghĩa Cách mạng Tháng Tám.", RoleInEvent: "Lãnh tụ cách mạng", ImageUrl: IMG.hcm, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-00000000000d", HistoricalEventId: E.e1968, VeteranId: null, Name: "Võ Nguyên Giáp", Biography: "Tổng Tư lệnh chỉ đạo chiến lược Tổng tiến công và nổi dậy Tết Mậu Thân.", RoleInEvent: "Tổng Tư lệnh", ImageUrl: IMG.giapho, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-00000000000e", HistoricalEventId: E.e1960d, VeteranId: V.dinh, Name: "Nguyễn Thị Định", Biography: "Chỉ huy phong trào Đồng Khởi tại Bến Tre.", RoleInEvent: "Lãnh đạo khởi nghĩa", ImageUrl: IMG.dongkhoi, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-00000000000f", HistoricalEventId: E.e1975h, VeteranId: null, Name: "Văn Tiến Dũng", Biography: "Tư lệnh Mặt trận Hồ Chí Minh, trực tiếp chỉ huy tiến công giải phóng Sài Gòn.", RoleInEvent: "Tư lệnh chiến dịch", ImageUrl: IMG.dbpWin, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000010", HistoricalEventId: E.e1954d, VeteranId: V.tan, Name: "Lê Trọng Tấn", Biography: "Đại đoàn trưởng Đại đoàn 312 trong chiến dịch Điện Biên Phủ.", RoleInEvent: "Chỉ huy đại đoàn chủ lực", ImageUrl: IMG.dbpVm, CreatedAt: ts },
  { Id: "dddddddd-0000-0000-0000-000000000011", HistoricalEventId: E.e1965t, VeteranId: null, Name: "Đoàn 559", Biography: "Lực lượng mở và bảo vệ Đường Trường Sơn — huyết mạch vận tải chiến lược.", RoleInEvent: "Đơn vị vận tải chiến lược", ImageUrl: IMG.trail, CreatedAt: ts },
];

const eventTagPairs = [
  [E.e1890, T.diadanh],
  [E.e1911, T.diadanh],
  [E.e1930d, T.vietminh],
  [E.e1930y, T.khangchien],
  [E.e1941v, T.vietminh],
  [E.e1944, T.vietminh],
  [E.e1945a, T.cmt8],
  [E.e1945t, T.cmt8],
  [E.e1950, T.khangchien],
  [E.e1954d, T.dbp],
  [E.e1954d, T.khangchien],
  [E.e1954g, T.khangchien],
  [E.e1960d, T.khangchien],
  [E.e1968, T.maithan],
  [E.e1965t, T.truongson],
  [E.e1972h, T.khangchien],
  [E.e1975h, T.thongnhat],
  [E.e1975h, T.ccb],
  [E.e1919, T.khangchien],
  [E.e1941p, T.vietminh],
  [E.e1954h, T.khangchien],
  [E.e1960c, T.diadanh],
  [E.e1973, T.khangchien],
  [E.e1975w, T.thongnhat],
];

const communityEvents = [
  {
    Id: "bbbbbbbb-0000-0000-0000-000000000006",
    CreatedBy: ADMIN,
    Title: "Tri ân chiến thắng Điện Biên Phủ 7/5",
    Description: "Gặp mặt CCB và thế hệ trẻ nhân kỷ niệm Chiến thắng Điện Biên Phủ.",
    EventType: "commemoration",
    Location: "Điện Biên",
    RegionId: R.dienbien,
    EventDate: "2027-05-07T09:00:00+07:00",
    MaxParticipants: 300,
    RegistrationAudience: "veteran_only",
    Status: "upcoming",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: "bbbbbbbb-0000-0000-0000-000000000007",
    CreatedBy: ADMIN,
    Title: "Đêm nhạc kỷ niệm Quốc khánh 2/9",
    Description: "Chương trình nghệ thuật và kể chuyện lịch sử nhân ngày Quốc khánh.",
    EventType: "social",
    Location: "Quảng trường Ba Đình, Hà Nội",
    RegionId: R.badinh,
    EventDate: "2027-09-02T19:00:00+07:00",
    MaxParticipants: 500,
    RegistrationAudience: "open",
    Status: "upcoming",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: "bbbbbbbb-0000-0000-0000-000000000008",
    CreatedBy: ADMIN,
    Title: "Kỷ niệm Ngày giải phóng miền Nam 30/4",
    Description: "Tọa đàm Đại thắng mùa Xuân 1975 với CCB và học sinh, sinh viên.",
    EventType: "conference",
    Location: "TP. Hồ Chí Minh",
    RegionId: R.tphcm,
    EventDate: "2027-04-30T08:30:00+07:00",
    MaxParticipants: 400,
    RegistrationAudience: "open",
    Status: "upcoming",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: "bbbbbbbb-0000-0000-0000-000000000009",
    CreatedBy: ADMIN,
    Title: "Ngày truyền thống Hội Cựu chiến binh Việt Nam 6/12",
    Description: "Kỷ niệm ngày truyền thống Hội CCB Việt Nam (6/12/1989).",
    EventType: "meeting",
    Location: "Hà Nội",
    RegionId: R.hanoi,
    EventDate: "2027-12-06T08:00:00+07:00",
    MaxParticipants: 250,
    RegistrationAudience: "veteran_only",
    Status: "upcoming",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: "bbbbbbbb-0000-0000-0000-000000000010",
    CreatedBy: ADMIN,
    Title: "Gặp mặt CCB nhân Ngày Thương binh – Liệt sĩ 27/7",
    Description: "Chương trình tri ân, gặp gỡ và hỗ trợ hội viên CCB nhân ngày 27/7.",
    EventType: "commemoration",
    Location: "Hà Nội",
    RegionId: R.hanoi,
    EventDate: "2025-07-27T08:00:00+07:00",
    MaxParticipants: 200,
    RegistrationAudience: "veteran_only",
    Status: "completed",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: "bbbbbbbb-0000-0000-0000-000000000011",
    CreatedBy: ADMIN,
    Title: "Tọa đàm kỷ niệm 80 năm Quốc khánh 2/9",
    Description: "Tọa đàm lịch sử với CCB, học sinh và sinh viên tại Quảng trường Ba Đình.",
    EventType: "conference",
    Location: "Quảng trường Ba Đình, Hà Nội",
    RegionId: R.badinh,
    EventDate: "2025-09-02T14:00:00+07:00",
    MaxParticipants: 350,
    RegistrationAudience: "open",
    Status: "completed",
    CreatedAt: ts,
    UpdatedAt: null,
    DeletedAt: null,
  },
];

const eventRegistrations = [
  { Id: "cccccccc-0000-0000-0000-000000000001", EventId: "bbbbbbbb-0000-0000-0000-000000000006", UserId: VETERAN_USER, VeteranId: V.truong, Status: "registered", RegisteredAt: ts },
  { Id: "cccccccc-0000-0000-0000-000000000002", EventId: "bbbbbbbb-0000-0000-0000-000000000006", UserId: ADMIN, VeteranId: V.tan, Status: "registered", RegisteredAt: ts },
  { Id: "cccccccc-0000-0000-0000-000000000003", EventId: "bbbbbbbb-0000-0000-0000-000000000008", UserId: ADMIN, VeteranId: V.dinh, Status: "registered", RegisteredAt: ts },
  { Id: "cccccccc-0000-0000-0000-000000000004", EventId: "bbbbbbbb-0000-0000-0000-000000000009", UserId: VETERAN_USER, VeteranId: V.truong, Status: "registered", RegisteredAt: ts },
  { Id: "cccccccc-0000-0000-0000-000000000005", EventId: "bbbbbbbb-0000-0000-0000-000000000007", UserId: NORMAL_USER, VeteranId: null, Status: "registered", RegisteredAt: ts },
  { Id: "cccccccc-0000-0000-0000-000000000006", EventId: "bbbbbbbb-0000-0000-0000-000000000008", UserId: VETERAN_USER, VeteranId: V.truong, Status: "registered", RegisteredAt: ts },
  { Id: "cccccccc-0000-0000-0000-000000000007", EventId: "bbbbbbbb-0000-0000-0000-000000000010", UserId: VETERAN_USER, VeteranId: V.truong, Status: "attended", RegisteredAt: "2025-07-20T07:00:00+07:00" },
  { Id: "cccccccc-0000-0000-0000-000000000008", EventId: "bbbbbbbb-0000-0000-0000-000000000010", UserId: ADMIN, VeteranId: V.thai, Status: "attended", RegisteredAt: "2025-07-21T07:00:00+07:00" },
  { Id: "cccccccc-0000-0000-0000-000000000009", EventId: "bbbbbbbb-0000-0000-0000-000000000011", UserId: NORMAL_USER, VeteranId: null, Status: "attended", RegisteredAt: "2025-08-28T07:00:00+07:00" },
  { Id: "cccccccc-0000-0000-0000-00000000000a", EventId: "bbbbbbbb-0000-0000-0000-000000000011", UserId: VETERAN_USER, VeteranId: V.truong, Status: "attended", RegisteredAt: "2025-08-29T07:00:00+07:00" },
];

const articleRows = [
  article(
    "ffffffff-0000-0000-0000-000000000001",
    "Ba Đình 2/9/1945 — khoảnh khắc khai sinh nước Việt Nam mới",
    "ba-dinh-2-9-1945",
    "Tuyên ngôn Độc lập tại Quảng trường Ba Đình khẳng định quyền tự quyết của dân tộc Việt Nam sau Cách mạng Tháng Tám.",
    [
      "Sáng ngày 2/9/1945, trước hàng vạn đồng bào Hà Nội, Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập — văn bản pháp lý khai sinh nước Việt Nam Dân chủ Cộng hòa.",
      "Tuyên ngôn kế thừa tinh thần bình đẳng, tự do của Tuyên ngôn Độc lập Hoa Kỳ và Cách mạng Pháp, đồng thời khẳng định quyền độc lập, tự do thiêng liêng của dân tộc Việt Nam.",
      "Sự kiện mở ra kỷ nguyên mới: từ một dân tộc bị đô hộ gần một thế kỷ, nhân dân Việt Nam đứng lên làm chủ vận mệnh đất nước.",
    ],
    IMG.badinh,
    E.e1945t,
    null,
    [T.cmt8],
    { featured: true, featuredOrder: 1, views: 320 }
  ),
  article(
    "ffffffff-0000-0000-0000-000000000002",
    "Điện Biên Phủ — bản hùng ca năm châu",
    "dien-bien-phu-ban-hung-ca",
    "Chiến thắng lịch sử 7/5/1954 chấn động thế giới và buộc thực dân Pháp ngồi vào bàn đàm phán tại Genève.",
    [
      "Chiến dịch Điện Biên Phủ (13/3–7/5/1954) là đỉnh cao của cuộc kháng chiến chống thực dân Pháp, dưới sự chỉ huy trực tiếp của Đại tướng Võ Nguyên Giáp.",
      "Quân và dân ta đã lật ngược thế cờ: từ phòng thủ chuyển sang tiến công quyết liệt, đánh thắng tập đoàn cứ điểm mạnh nhất của địch tại Đông Dương.",
      "17h30 ngày 7/5/1954, tập đoàn cứ điểm Điện Biên Phủ đầu hàng. Chiến thắng tạo tiền đề cho Hiệp định Genève và cục diện mới ở Việt Nam.",
    ],
    IMG.dbpWin,
    E.e1954d,
    null,
    [T.dbp, T.khangchien],
    { featured: true, featuredOrder: 2, views: 510 }
  ),
  article(
    "ffffffff-0000-0000-0000-000000000003",
    "Đồng Khởi 1960 — ngọn lửa miền Nam",
    "dong-khoi-1960",
    "Phong trào Đồng Khởi tại Bến Tre bùng nổ, mở cao trào cách mạng miền Nam chống chính quyền Ngô Đình Diệm.",
    [
      "Năm 1960, nhân dân Bến Tre đồng loạt đứng lên phá tan ách đô hộ, tạo làn sóng Đồng Khởi lan rộng khắp miền Nam.",
      "Nguyễn Thị Định và lực lượng cách mạng địa phương đóng vai trò then chốt trong việc tổ chức, vận động quần chúng.",
      "Cao trào Đồng Khởi tạo tiền đề cho việc thành lập Mặt trận Dân tộc Giải phóng miền Nam Việt Nam vào cuối năm 1960.",
    ],
    IMG.dongkhoi,
    E.e1960d,
    null,
    [T.khangchien],
    { views: 210 }
  ),
  article(
    "ffffffff-0000-0000-0000-000000000004",
    "Tết Mậu Thân — bước ngoặt chiến lược",
    "tet-mau-than-buoc-ngoat",
    "Cuộc Tổng tiến công và nổi dậy Tết Mậu Thân 1968 tạo cú sốc chiến lược, thúc đẩy tiến trình đàm phán hòa bình.",
    [
      "Đầu năm 1968, quân và dân ta mở đợt Tổng tiến công và nổi dậy trên khắp miền Nam, tấn công vào trung tâm đô thị và các căn cứ quân sự quan trọng.",
      "Chiến dịch thể hiện quyết tâm giải phóng miền Nam, đồng thời tác động mạnh đến dư luận Mỹ và thế giới.",
      "Tết Mậu Thân là bước ngoặt chiến lược, buộc Mỹ phải điều chỉnh chiến lược chiến tranh và tìm hướng đàm phán.",
    ],
    IMG.dbpVm,
    E.e1968,
    null,
    [T.maithan],
    { views: 280 }
  ),
  article(
    "ffffffff-0000-0000-0000-000000000005",
    "Đại thắng mùa Xuân 1975 nhìn từ hôm nay",
    "dai-thang-mua-xuan-1975",
    "Chiến dịch Hồ Chí Minh kết thúc kháng chiến chống Mỹ, cứu nước — đất nước thu về một mối.",
    [
      "Từ 26/4 đến 30/4/1975, Chiến dịch Hồ Chí Minh toàn thắng. Quân ta tiến đánh Sài Gòn theo mệnh lệnh Thần tốc, táo bạo.",
      "12 giờ ngày 30/4/1975, xe tăng quân ta tiến vào Dinh Độc Lập. Chính quyền Sài Gòn đầu hàng vô điều kiện.",
      "Đại thắng mùa Xuân 1975 là đỉnh cao của cuộc kháng chiến chống Mỹ, cứu nước — mở ra kỷ nguyên độc lập, thống nhất, xây dựng và bảo vệ Tổ quốc.",
    ],
    IMG.dbpWin,
    E.e1975h,
    null,
    [T.thongnhat],
    { featured: true, featuredOrder: 3, views: 640 }
  ),
  article(
    "ffffffff-0000-0000-0000-000000000006",
    "Hội Cựu chiến binh Việt Nam — ngày truyền thống 6/12",
    "hoi-ccb-ngay-truyen-thong-6-12",
    "Ngày 6/12/1989, Bộ Chính trị quyết định thành lập Hội CCB Việt Nam — tổ chức chính trị xã hội của hội viên là cựu chiến binh.",
    [
      "Hội Cựu chiến binh Việt Nam ra đời ngày 6/12/1989, gắn với truyền thống đoàn kết, giúp đỡ lẫn nhau và phát huy vai trò gương mẫu của cựu chiến binh.",
      "Hội là cầu nối giữa thế hệ đã chiến đấu và thế hệ trẻ, góp phần giáo dục truyền thống yêu nước, tinh thần quân đội.",
      "Hàng năm, ngày 6/12 được coi là ngày truyền thống của Hội — dịp tri ân, gặp gỡ và tổ chức các hoạt động cộng đồng.",
    ],
    IMG.hcm,
    null,
    "bbbbbbbb-0000-0000-0000-000000000009",
    [T.ccb],
    { views: 150 }
  ),
  article(
    "ffffffff-0000-0000-0000-000000000007",
    "22/12/1944 — ngày truyền thống Quân đội nhân dân",
    "ngay-thanh-lap-quan-doi-1944",
    "Đội Việt Nam Tuyên truyền Giải phóng quân ra đời tại Cao Bằng — mốc son đánh dấu sự ra đời của Quân đội nhân dân Việt Nam.",
    [
      "Ngày 22/12/1944, Đội Việt Nam Tuyên truyền Giải phóng quân thành lập tại Cao Bằng với 34 chiến sĩ, do Võ Nguyên Giáp chỉ huy.",
      "Đội quân đánh thắng trận đầu tại Phai Khắt, Nà Ngần, mở đầu truyền thống chiến đấu anh dũng của Quân đội nhân dân.",
      "Ngày 22/12 hàng năm được tổ chức kỷ niệm Ngày thành lập Quân đội nhân dân Việt Nam.",
    ],
    IMG.giapho,
    E.e1944,
    null,
    [T.vietminh],
    { views: 190 }
  ),
  article(
    "ffffffff-0000-0000-0000-000000000008",
    "Hiệp định Paris 1973 và hệ quả chiến lược",
    "hiep-dinh-paris-1973",
    "Hiệp định Paris buộc Mỹ rút quân, tạo thuận lợi chiến lược cho tổng tiến công giải phóng miền Nam.",
    [
      "Ngày 27/1/1973, Hiệp định Paris về chấm dứt chiến tranh, lập lại hòa bình ở Việt Nam được ký kết bởi bốn bên.",
      "Mỹ cam kết rút hết quân viễn chinh và lực lượng đồng minh khỏi Việt Nam, chấm dứt can thiệp quân sự.",
      "Hiệp định tạo thế chủ động chiến lược cho ta, chuẩn bị cho các đợt tiến công quyết định dẫn tới Đại thắng mùa Xuân 1975.",
    ],
    IMG.paris,
    E.e1973,
    null,
    [T.khangchien],
    { views: 175 }
  ),
];

const articles = articleRows.map(({ _tagIds, ...row }) => row);
const articleTags = articleRows.flatMap((row) =>
  row._tagIds.map((TagId) => ({ ArticleId: row.Id, TagId }))
);

const connections = [
  { Id: "aaaaaaaa-0000-0000-0000-000000000001", VeteranId1: V.giap, VeteranId2: V.tan, ConnectionType: "unit", Status: "accepted", CreatedAt: ts },
  { Id: "aaaaaaaa-0000-0000-0000-000000000002", VeteranId1: V.giap, VeteranId2: V.thai, ConnectionType: "unit", Status: "accepted", CreatedAt: ts },
  { Id: "aaaaaaaa-0000-0000-0000-000000000003", VeteranId1: V.giot, VeteranId2: V.tan, ConnectionType: "unit", Status: "accepted", CreatedAt: ts },
  { Id: "aaaaaaaa-0000-0000-0000-000000000004", VeteranId1: V.dinh, VeteranId2: V.troi, ConnectionType: "region", Status: "accepted", CreatedAt: ts },
  { Id: "aaaaaaaa-0000-0000-0000-000000000005", VeteranId1: V.truong, VeteranId2: V.songhao, ConnectionType: "period", Status: "accepted", CreatedAt: ts },
  // veteran@ (Bế Xuân Trường) — pending incoming + accepted peers for connections UI
  { Id: "aaaaaaaa-0000-0000-0000-000000000006", VeteranId1: V.tan, VeteranId2: V.truong, ConnectionType: "unit", Status: "pending", CreatedAt: ts },
  { Id: "aaaaaaaa-0000-0000-0000-000000000007", VeteranId1: V.truong, VeteranId2: V.thai, ConnectionType: "unit", Status: "accepted", CreatedAt: ts },
  { Id: "aaaaaaaa-0000-0000-0000-000000000008", VeteranId1: V.dinh, VeteranId2: V.truong, ConnectionType: "region", Status: "accepted", CreatedAt: ts },
];

function media(id, url, type, name, entityType = null, entityId = null, created = "2024-01-06T07:00:00+07:00", fileSize = 0) {
  return {
    Id: id,
    UploadedBy: ADMIN,
    FileUrl: url,
    FileType: type,
    OriginalName: name,
    FileSize: fileSize,
    EntityType: entityType,
    EntityId: entityId,
    CreatedAt: created,
  };
}

let mid = 1;
const pad = (n) => String(n).padStart(3, "0");
const nextMediaId = () => `dd111111-0000-0000-0000-000000000${pad(mid++)}`;

const mediaFiles = [];
for (const ev of historicalEvents) {
  mediaFiles.push(
    media(nextMediaId(), cover[ev.Id] ?? IMG.hcm, "image", `Ảnh tư liệu: ${ev.Title}`, "historical_event", ev.Id)
  );
}

// Extra DBP images/videos/docs
mediaFiles.push(media(nextMediaId(), IMG.dbpVm, "image", "Ảnh tư liệu: Bộ đội tại Điện Biên Phủ", "historical_event", E.e1954d));
mediaFiles.push(media(nextMediaId(), "https://www.youtube.com/watch?v=jy7Z3oYOp7w", "video", "Phim tài liệu: Chiến thắng Điện Biên Phủ 1954", "historical_event", E.e1954d));
mediaFiles.push(media(nextMediaId(), "https://www.youtube.com/watch?v=wgY50Q1JLXE", "video", "VTV: 70 năm Chiến thắng Điện Biên Phủ", "historical_event", E.e1954d));
mediaFiles.push(media(nextMediaId(), "https://archive.org/details/72662EndOfAnEmpire", "document", "Tư liệu điện ảnh: French involvement & Dien Bien Phu (Archive.org)", "historical_event", E.e1954d, ts, 2048000));
mediaFiles.push(media(nextMediaId(), "https://afe.easia.columbia.edu/ps/vietnam/independence.pdf", "document", "Tuyên ngôn Độc lập 2/9/1945 (PDF — Columbia AFE)", "historical_event", E.e1945t, ts, 512000));
mediaFiles.push(media(nextMediaId(), "https://www.youtube.com/watch?v=6pD94NA_OYA", "video", "Tư liệu: Tết Mậu Thân 1968", "historical_event", E.e1968));
mediaFiles.push(media(nextMediaId(), "https://www.youtube.com/watch?v=bp7JBr8D_q4", "video", "Tóm tắt: Chiến dịch Hồ Chí Minh 1975", "historical_event", E.e1975h));
mediaFiles.push(media(nextMediaId(), "https://www.youtube.com/watch?v=5-MZkgVBbVU", "video", "Phim tài liệu: Chiến thắng Điện Biên Phủ", "historical_event", E.e1954d));
mediaFiles.push(media(nextMediaId(), IMG.trail, "image", "Ảnh tư liệu: Đường Hồ Chí Minh", "historical_event", E.e1965t));
mediaFiles.push(media(nextMediaId(), IMG.paris, "image", "Ảnh tư liệu: Ký kết Hiệp định Paris 1973", "historical_event", E.e1973));

// Article covers (entity media for news portal)
for (const row of articles) {
  if (row.ImageUrl) {
    mediaFiles.push(
      media(nextMediaId(), row.ImageUrl, "image", `Ảnh bìa: ${row.Title}`, "article", row.Id)
    );
  }
}

// Community event covers
for (const ev of communityEvents) {
  const coverUrl =
    ev.RegionId === R.dienbien
      ? IMG.dbpWin
      : ev.RegionId === R.badinh
        ? IMG.badinh
        : ev.RegionId === R.tphcm
          ? IMG.dbpWin
          : IMG.hcm;
  mediaFiles.push(
    media(nextMediaId(), coverUrl, "image", `Ảnh sự kiện: ${ev.Title}`, "community_event", ev.Id)
  );
}

// Veteran / user avatar media — symbolic tư liệu (không dùng ảnh nhân vật lịch sử khác cho hồ sơ đang hoạt động)
const truongPortraitId = "dd111111-0000-0000-0000-000000000200";
const truongMemoryPhotoMediaId = "dd111111-0000-0000-0000-000000000201";
const veteranUserAvatarMediaId = "dd111111-0000-0000-0000-000000000202";
const normalUserAvatarMediaId = "dd111111-0000-0000-0000-000000000203";
const truongAvatarUrl = IMG.hcm;
mediaFiles.push(
  media(truongPortraitId, truongAvatarUrl, "image", "Ảnh đại diện hồ sơ CCB — Bế Xuân Trường", "veteran", V.truong)
);
mediaFiles.push(
  media(truongMemoryPhotoMediaId, IMG.caobang, "image", "Kỷ niệm Cao Bằng — Bế Xuân Trường", "veteran", V.truong)
);
mediaFiles.push(
  media(veteranUserAvatarMediaId, truongAvatarUrl, "image", "Avatar tài khoản veteran@ccb.vn", "user", VETERAN_USER)
);
mediaFiles.push(
  media(normalUserAvatarMediaId, IMG.nharong, "image", "Avatar tài khoản user@ccb.vn", "user", NORMAL_USER)
);

const userProfiles = [
  { UserId: VETERAN_USER, AvatarUrl: truongAvatarUrl },
  { UserId: NORMAL_USER, AvatarUrl: IMG.nharong },
  { UserId: ADMIN, AvatarUrl: IMG.badinh },
];

const POST = {
  p1: "ee111111-0000-0000-0000-000000000001",
  p2: "ee111111-0000-0000-0000-000000000002",
  p3: "ee111111-0000-0000-0000-000000000003",
  p4: "ee111111-0000-0000-0000-000000000004",
};

const communityPosts = [
  {
    Id: POST.p1,
    AuthorId: VETERAN_USER,
    Content:
      "Hôm nay tôi có mặt tại buổi gặp mặt hội viên CCB tại Hà Nội. Rất xúc động khi được nghe các đồng đội kể lại hành trình chiến đấu và công tác xây dựng Tổ quốc sau ngày thống nhất. Mong cổng thông tin này giúp thế hệ trẻ hiểu thêm về giá trị hòa bình.",
    ImageUrl: IMG.hcm,
    Status: "published",
    LikeCount: 2,
    CommentCount: 3,
    CreatedAt: "2025-09-10T10:00:00+07:00",
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: POST.p2,
    AuthorId: NORMAL_USER,
    Content:
      "Lần đầu đọc loạt bài về Chiến thắng Điện Biên Phủ trên cổng thông tin — tự hào và biết ơn thế hệ đi trước. Có ai muốn cùng tham gia tọa đàm 2/9 năm sau không?",
    ImageUrl: null,
    Status: "published",
    LikeCount: 2,
    CommentCount: 2,
    CreatedAt: "2025-09-12T15:30:00+07:00",
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: POST.p3,
    AuthorId: ADMIN,
    Content:
      "Chào mừng bạn đến với cổng thông tin CCB — nơi kết nối lịch sử số và cộng đồng cựu chiến binh. Hãy khám phá timeline 1890–1975, đăng ký sự kiện và chia sẻ câu chuyện của bạn.",
    ImageUrl: IMG.badinh,
    Status: "published",
    LikeCount: 1,
    CommentCount: 1,
    CreatedAt: "2025-08-01T08:00:00+07:00",
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: POST.p4,
    AuthorId: VETERAN_USER,
    Content:
      "Kỷ niệm ngày thành lập Quân đội nhân dân 22/12 — tôi luôn nhớ lời dạy của các thế hệ đi trước: kiên trì, đoàn kết và phụng sự Tổ quốc.",
    ImageUrl: IMG.giapho,
    Status: "published",
    LikeCount: 1,
    CommentCount: 0,
    CreatedAt: "2025-12-22T06:30:00+07:00",
    UpdatedAt: null,
    DeletedAt: null,
  },
];

const communityPostComments = [
  {
    Id: "ee222222-0000-0000-0000-000000000001",
    PostId: POST.p1,
    AuthorId: NORMAL_USER,
    Content: "Cảm ơn thượng tướng đã chia sẻ. Em là sinh viên, rất mong được tham gia thêm các buổi gặp gỡ như thế này.",
    ParentCommentId: null,
    CreatedAt: "2025-09-10T14:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee222222-0000-0000-0000-000000000002",
    PostId: POST.p1,
    AuthorId: VETERAN_USER,
    Content: "Cảm ơn em. Hội CCB luôn chào đón thế hệ trẻ cùng học hỏi và lan tỏa giá trị lịch sử.",
    ParentCommentId: "ee222222-0000-0000-0000-000000000001",
    CreatedAt: "2025-09-10T16:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee222222-0000-0000-0000-000000000003",
    PostId: POST.p1,
    AuthorId: ADMIN,
    Content: "Chúng tôi sẽ đăng lịch sự kiện mở trên cổng — theo dõi mục Sự kiện cộng đồng nhé.",
    ParentCommentId: null,
    CreatedAt: "2025-09-11T09:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee222222-0000-0000-0000-000000000004",
    PostId: POST.p2,
    AuthorId: VETERAN_USER,
    Content: "Rất vui khi thấy bạn trẻ quan tâm. Tọa đàm 2/9 năm sau sẽ mở đăng ký trên cổng — hẹn gặp bạn.",
    ParentCommentId: null,
    CreatedAt: "2025-09-13T08:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee222222-0000-0000-0000-000000000005",
    PostId: POST.p2,
    AuthorId: ADMIN,
    Content: "Bạn có thể lưu bài viết về Điện Biên Phủ vào mục Đã lưu để đọc lại sau.",
    ParentCommentId: null,
    CreatedAt: "2025-09-13T10:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee222222-0000-0000-0000-000000000006",
    PostId: POST.p3,
    AuthorId: NORMAL_USER,
    Content: "Giao diện đẹp và dễ dùng. Tôi đã bookmark vài sự kiện lịch sử để đọc dần.",
    ParentCommentId: null,
    CreatedAt: "2025-08-02T11:00:00+07:00",
    DeletedAt: null,
  },
];

const communityPostLikes = [
  { PostId: POST.p1, UserId: NORMAL_USER, CreatedAt: "2025-09-10T12:00:00+07:00" },
  { PostId: POST.p1, UserId: ADMIN, CreatedAt: "2025-09-10T13:00:00+07:00" },
  { PostId: POST.p2, UserId: VETERAN_USER, CreatedAt: "2025-09-12T18:00:00+07:00" },
  { PostId: POST.p2, UserId: ADMIN, CreatedAt: "2025-09-13T09:00:00+07:00" },
  { PostId: POST.p3, UserId: NORMAL_USER, CreatedAt: "2025-08-01T12:00:00+07:00" },
  { PostId: POST.p4, UserId: NORMAL_USER, CreatedAt: "2025-12-22T10:00:00+07:00" },
];

const APPEAL = {
  a1: "ee333333-0000-0000-0000-000000000001",
  a2: "ee333333-0000-0000-0000-000000000002",
  a3: "ee333333-0000-0000-0000-000000000003",
};

const communityAppeals = [
  {
    Id: APPEAL.a1,
    AuthorId: ADMIN,
    Title: "Quyên góp hỗ trợ CCB có hoàn cảnh khó khăn tại vùng sâu vùng xa",
    Slug: "quyen-gop-ho-tro-ccb-vung-sau-vung-xa",
    Content:
      "Hội CCB phát động đợt quyên góp nhân dịp 27/7 nhằm hỗ trợ chi phí khám chữa bệnh, sửa nhà và sinh hoạt phí cho hội viên có hoàn cảnh khó khăn. Mọi đóng góp đều được công khai minh bạch.",
    Excerpt: "Đợt quyên góp nhân Ngày Thương binh – Liệt sĩ, hỗ trợ hội viên CCB khó khăn.",
    ImageUrl: IMG.hcm,
    AppealType: "charity",
    OrganizationName: "Hội Cựu chiến binh Việt Nam",
    BankName: "Ngân hàng Công thương Việt Nam",
    BankAccount: "1234567890",
    BankImageUrl: null,
    TransferNote: "CCB UNG HO 2025",
    ContactPhone: "0243xxxxxxx",
    ContactEmail: "hotro@ccb.vn",
    Deadline: "2026-07-31T23:59:59+07:00",
    Status: "published",
    ViewCount: 420,
    CommentCount: 2,
    PublishedAt: "2025-07-01T08:00:00+07:00",
    CreatedAt: "2025-06-28T08:00:00+07:00",
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: APPEAL.a2,
    AuthorId: ADMIN,
    Title: "Tình nguyện số hóa ảnh tư liệu chiến trường Điện Biên Phủ",
    Slug: "tinh-nguyen-so-hoa-anh-tu-lieu-dien-bien-phu",
    Content:
      "Kêu gọi tình nguyện viên và hội viên CCB cùng số hóa, chú thích ảnh tư liệu Điện Biên Phủ để đưa lên thư viện số của cổng thông tin. Buổi tập trung tại Hà Nội, hỗ trợ ăn trưa và hướng dẫn kỹ thuật.",
    Excerpt: "Tình nguyện số hóa tư liệu ảnh Điện Biên Phủ cho thư viện số CCB.",
    ImageUrl: IMG.dbpWin,
    AppealType: "community_activity",
    OrganizationName: "Ban Truyền thông Hội CCB",
    BankName: null,
    BankAccount: null,
    BankImageUrl: null,
    TransferNote: null,
    ContactPhone: "0903xxxxxxx",
    ContactEmail: "thuvien@ccb.vn",
    Deadline: "2026-05-07T17:00:00+07:00",
    Status: "published",
    ViewCount: 310,
    CommentCount: 2,
    PublishedAt: "2025-05-01T08:00:00+07:00",
    CreatedAt: "2025-04-28T08:00:00+07:00",
    UpdatedAt: null,
    DeletedAt: null,
  },
  {
    Id: APPEAL.a3,
    AuthorId: ADMIN,
    Title: "Đăng ký đội tình nguyện đồng hành cùng thế hệ trẻ tìm hiểu lịch sử",
    Slug: "dang-ky-doi-tinh-nguyen-dong-hanh-lich-su",
    Content:
      "Hội CCB tuyển tình nguyện viên là hội viên có kinh nghiệm, sẵn sàng chia sẻ câu chuyện chiến đấu và xây dựng với học sinh, sinh viên trong các chuyến trải nghiệm tại di tích lịch sử.",
    Excerpt: "Tuyển tình nguyện viên CCB đồng hành giáo dục truyền thống cho thế hệ trẻ.",
    ImageUrl: IMG.trail,
    AppealType: "community_activity",
    OrganizationName: "Hội Cựu chiến binh Việt Nam",
    BankName: null,
    BankAccount: null,
    BankImageUrl: null,
    TransferNote: null,
    ContactPhone: "0243xxxxxxx",
    ContactEmail: "tuvan@ccb.vn",
    Deadline: "2026-12-31T23:59:59+07:00",
    Status: "published",
    ViewCount: 185,
    CommentCount: 1,
    PublishedAt: "2025-10-01T08:00:00+07:00",
    CreatedAt: "2025-09-28T08:00:00+07:00",
    UpdatedAt: null,
    DeletedAt: null,
  },
];

const communityAppealComments = [
  {
    Id: "ee444444-0000-0000-0000-000000000001",
    AppealId: APPEAL.a1,
    AuthorId: VETERAN_USER,
    Content: "Tôi đã chuyển khoản ủng hộ. Mong Hội sớm công bố danh sách minh bạch.",
    ParentCommentId: null,
    CreatedAt: "2025-07-05T10:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee444444-0000-0000-0000-000000000002",
    AppealId: APPEAL.a1,
    AuthorId: NORMAL_USER,
    Content: "Có thể ủng hộ trực tiếp tại chi hội địa phương không ạ?",
    ParentCommentId: null,
    CreatedAt: "2025-07-06T14:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee444444-0000-0000-0000-000000000003",
    AppealId: APPEAL.a2,
    AuthorId: NORMAL_USER,
    Content: "Em đăng ký tham gia buổi số hóa cuối tuần. Cần mang theo laptop không ạ?",
    ParentCommentId: null,
    CreatedAt: "2025-05-10T09:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee444444-0000-0000-0000-000000000004",
    AppealId: APPEAL.a2,
    AuthorId: ADMIN,
    Content: "Ban tổ chức sẽ chuẩn bị máy quét — bạn chỉ cần mang ảnh tư liệm hoặc USB nếu có.",
    ParentCommentId: "ee444444-0000-0000-0000-000000000003",
    CreatedAt: "2025-05-10T11:00:00+07:00",
    DeletedAt: null,
  },
  {
    Id: "ee444444-0000-0000-0000-000000000005",
    AppealId: APPEAL.a3,
    AuthorId: VETERAN_USER,
    Content: "Tôi sẵn sàng tham gia đợt đầu tại Hà Nội — liên hệ tôi qua hội chi hội Ba Đình.",
    ParentCommentId: null,
    CreatedAt: "2025-10-05T08:00:00+07:00",
    DeletedAt: null,
  },
];

const notifications = [
  {
    Id: "ee555555-0000-0000-0000-000000000001",
    UserId: VETERAN_USER,
    Type: "connection_request",
    Title: "Lê Trọng Tấn gửi lời kết nối",
    Content: "Bạn có lời mời kết nối đồng đội mới — cùng đơn vị Đại đoàn 312.",
    IsRead: false,
    CreatedAt: "2025-09-01T08:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000002",
    UserId: VETERAN_USER,
    Type: "connection_update",
    Title: "Kết nối với Hoàng Văn Thái đã được chấp nhận",
    Content: "Hai hồ sơ CCB đã liên kết — xem gợi ý kết nối và lịch sử công tác.",
    IsRead: true,
    CreatedAt: "2025-08-15T10:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000003",
    UserId: VETERAN_USER,
    Type: "post_like",
    Title: "Trần Thị Người Dùng đã thích bài viết của bạn",
    Content: "Hôm nay tôi có mặt tại buổi gặp mặt hội viên CCB tại Hà Nội…",
    IsRead: false,
    CreatedAt: "2025-09-10T12:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000004",
    UserId: VETERAN_USER,
    Type: "post_comment",
    Title: "Trần Thị Người Dùng đã bình luận bài viết của bạn",
    Content: "Cảm ơn thượng tướng đã chia sẻ. Em là sinh viên…",
    IsRead: true,
    CreatedAt: "2025-09-10T14:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000005",
    UserId: VETERAN_USER,
    Type: "event_registration",
    Title: "Đăng ký sự kiện thành công",
    Content: "Bạn đã đăng ký: Tri ân chiến thắng Điện Biên Phủ 7/5.",
    IsRead: true,
    CreatedAt: "2024-01-04T08:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000006",
    UserId: NORMAL_USER,
    Type: "post_comment",
    Title: "Bế Xuân Trường đã bình luận bài viết của bạn",
    Content: "Rất vui khi thấy bạn trẻ quan tâm. Tọa đàm 2/9 năm sau…",
    IsRead: false,
    CreatedAt: "2025-09-13T08:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000007",
    UserId: NORMAL_USER,
    Type: "system",
    Title: "Chào mừng đến cổng thông tin CCB",
    Content: "Khám phá timeline lịch sử, lưu bài viết yêu thích và đăng ký sự kiện cộng đồng.",
    IsRead: true,
    CreatedAt: "2025-08-01T08:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000008",
    UserId: ADMIN,
    Type: "event_registration",
    Title: "Đăng ký mới: Tri ân Điện Biên Phủ",
    Content: "Trần Thị Người Dùng đã đăng ký sự kiện Đêm nhạc kỷ niệm Quốc khánh 2/9.",
    IsRead: false,
    CreatedAt: "2024-01-04T08:00:00+07:00",
  },
  {
    Id: "ee555555-0000-0000-0000-000000000009",
    UserId: ADMIN,
    Type: "system",
    Title: "Bản tin quản trị tuần này",
    Content: "3 hoạt động cộng đồng đang mở, 2 bài viết chờ duyệt xuất bản, 5 kết nối CCB pending.",
    IsRead: true,
    CreatedAt: "2025-09-14T07:00:00+07:00",
  },
];

const auditLogs = [
  {
    Id: "ee666666-0000-0000-0000-000000000001",
    UserId: ADMIN,
    Action: "CREATE",
    EntityType: "articles",
    EntityId: "ffffffff-0000-0000-0000-000000000002",
    OldData: null,
    NewData: '{"title":"Điện Biên Phủ — bản hùng ca năm châu","status":"published"}',
    IpAddress: "127.0.0.1",
    CreatedAt: "2024-01-04T07:30:00+07:00",
  },
  {
    Id: "ee666666-0000-0000-0000-000000000002",
    UserId: ADMIN,
    Action: "UPDATE",
    EntityType: "community-events",
    EntityId: "bbbbbbbb-0000-0000-0000-000000000006",
    OldData: '{"status":"draft"}',
    NewData: '{"status":"upcoming"}',
    IpAddress: "127.0.0.1",
    CreatedAt: "2024-01-05T09:00:00+07:00",
  },
  {
    Id: "ee666666-0000-0000-0000-000000000003",
    UserId: VETERAN_USER,
    Action: "CREATE",
    EntityType: "veteran-connections",
    EntityId: "aaaaaaaa-0000-0000-0000-000000000007",
    OldData: null,
    NewData: '{"veteranId1":"88888888-0000-0000-0000-000000000001","status":"accepted"}',
    IpAddress: "127.0.0.1",
    CreatedAt: "2025-08-15T10:00:00+07:00",
  },
  {
    Id: "ee666666-0000-0000-0000-000000000004",
    UserId: NORMAL_USER,
    Action: "CREATE",
    EntityType: "event-registrations",
    EntityId: "cccccccc-0000-0000-0000-000000000005",
    OldData: null,
    NewData: '{"eventId":"bbbbbbbb-0000-0000-0000-000000000007","status":"registered"}',
    IpAddress: "127.0.0.1",
    CreatedAt: "2024-01-04T08:00:00+07:00",
  },
  {
    Id: "ee666666-0000-0000-0000-000000000005",
    UserId: ADMIN,
    Action: "CREATE",
    EntityType: "community-appeals",
    EntityId: APPEAL.a1,
    OldData: null,
    NewData: '{"title":"Quyên góp hỗ trợ CCB có hoàn cảnh khó khăn","status":"published"}',
    IpAddress: "127.0.0.1",
    CreatedAt: "2025-07-01T08:00:00+07:00",
  },
  {
    Id: "ee666666-0000-0000-0000-000000000006",
    UserId: ADMIN,
    Action: "CREATE",
    EntityType: "community-posts",
    EntityId: POST.p3,
    OldData: null,
    NewData: '{"authorId":"11111111-1111-1111-1111-111111111111","status":"published"}',
    IpAddress: "127.0.0.1",
    CreatedAt: "2025-08-01T08:00:00+07:00",
  },
];

const veteranImportBatches = [
  {
    Id: "ee777777-0000-0000-0000-000000000001",
    ImportedBy: ADMIN,
    FileName: "demo_ccb_import_2025.xlsx",
    TotalRows: 48,
    SuccessCount: 45,
    FailedCount: 2,
    SkippedCount: 1,
    CreatedAt: "2025-06-15T10:00:00+07:00",
  },
];

const veteranMemoryAlbums = [
  {
    Id: "aaeeeeee-1111-1111-1111-111111110001",
    VeteranId: V.truong,
    Title: "Hành trình chiến trường và Hội CCB",
    SortOrder: 0,
    CreatedAt: ts,
    UpdatedAt: null,
  },
];

const veteranMemoryPhotos = [
  {
    Id: "aaeeeeee-1111-1111-1111-111111110101",
    AlbumId: "aaeeeeee-1111-1111-1111-111111110001",
    MediaFileId: truongPortraitId,
    Reflection:
      "Từ quê hương Cao Bằng đến Thủ đô, mỗi năm tháng trong quân ngũ là một trang sử gắn với đồng đội và nhân dân.",
    SortOrder: 0,
    CreatedAt: ts,
    UpdatedAt: null,
  },
  {
    Id: "aaeeeeee-1111-1111-1111-111111110102",
    AlbumId: "aaeeeeee-1111-1111-1111-111111110001",
    MediaFileId: truongMemoryPhotoMediaId,
    Reflection:
      "Công tác tại Hội CCB là tiếp nối trách nhiệm với những người đã cùng chiến đấu — chăm lo đời sống và tôn vinh truyền thống.",
    SortOrder: 1,
    CreatedAt: ts,
    UpdatedAt: null,
  },
];

function assertValidGuid(value, label) {
  if (!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(value)) {
    throw new Error(`Invalid Guid for ${label}: ${value}`);
  }
}

function collectGuids(node, path = "root", out = []) {
  if (Array.isArray(node)) {
    node.forEach((item, i) => collectGuids(item, `${path}[${i}]`, out));
    return out;
  }
  if (node && typeof node === "object") {
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === "string" && (key === "Id" || key.endsWith("Id") || key === "UploadedBy" || key === "CreatedBy" || key === "AuthorId" || key === "MediaFileId" || key === "AlbumId" || key === "PostId" || key === "AppealId" || key === "UserId" || key === "ImportedBy")) {
        if (value != null) out.push([`${path}.${key}`, value]);
      } else {
        collectGuids(value, `${path}.${key}`, out);
      }
    }
  }
  return out;
}

const demoData = {
  historicalPeriods,
  regions,
  militaryUnits,
  tags,
  veterans,
  serviceHistories,
  historicalEvents,
  historicalFigures: figures,
  historicalEventTags: eventTagPairs.map(([HistoricalEventId, TagId]) => ({ HistoricalEventId, TagId })),
  communityEvents,
  eventRegistrations,
  articles,
  articleTags,
  veteranConnections: connections,
  mediaFiles,
  veteranMemoryAlbums,
  veteranMemoryPhotos,
  userProfiles,
  communityPosts,
  communityPostComments,
  communityPostLikes,
  communityAppeals,
  communityAppealComments,
  notifications,
  auditLogs,
  veteranImportBatches,
};

// Supplement: same home veterans/events/media + social for idempotent merge on existing DBs
const supplement = {
  historicalEvents,
  historicalFigures: figures,
  historicalEventTags: eventTagPairs.map(([HistoricalEventId, TagId]) => ({ HistoricalEventId, TagId })),
  articles,
  articleTags,
  communityEvents,
  eventRegistrations,
  veterans: veterans.filter((v) =>
    [V.truong, V.giot, V.dinh, V.thai, V.troi].includes(v.Id)
  ),
  serviceHistories: serviceHistories.filter((s) =>
    [V.truong, V.giot, V.dinh, V.thai, V.troi].includes(s.VeteranId)
  ),
  mediaFiles,
  veteranMemoryAlbums,
  veteranMemoryPhotos,
  userProfiles,
  communityPosts,
  communityPostComments,
  communityPostLikes,
  communityAppeals,
  communityAppealComments,
  notifications,
  veteranConnections: connections,
};

writeFileSync(join(seedDir, "demo_data.json"), JSON.stringify(demoData, null, 2) + "\n", "utf8");
writeFileSync(join(seedDir, "demo_data_supplement.json"), JSON.stringify(supplement, null, 2) + "\n", "utf8");

for (const [label, value] of collectGuids(demoData)) assertValidGuid(value, label);
for (const [label, value] of collectGuids(supplement)) assertValidGuid(value, `supplement.${label}`);

console.log(
  `Wrote demo_data.json (${historicalEvents.length} events, ${veterans.length} veterans, ${connections.length} connections, ${communityPosts.length} posts, ${communityAppeals.length} appeals, ${notifications.length} notifications)`
);
console.log(
  `Wrote demo_data_supplement.json (${mediaFiles.length} mediaFiles, ${communityPosts.length} posts, ${notifications.length} notifications)`
);
