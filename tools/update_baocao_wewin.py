# -*- coding: utf-8 -*-
"""Cập nhật BaoCaoGoc.docx cho thực tập tại WeWin Education."""
from __future__ import annotations

import copy
import re
from docx import Document

SRC = r"c:\Users\PC\Downloads\BaoCaoGoc.docx"
DST = r"c:\Users\PC\Downloads\BaoCaoGoc_WeWin.docx"

STUDENT_NAME = "LÊ TRỌNG TÍN"
STUDENT_ID = "225053822"
STUDENT_CLASS = "22D1ITE-SWE02"
GVHD = "ThS. Hoàng Văn Hiếu"
CBHD = "Trần Ngọc Thanh Tân"
INTERNSHIP_START = "20/04/2026"
INTERNSHIP_END = "11/07/2026"
INTERNSHIP_SITE = "292B Nơ Trang Long, Phường Bình Thạnh, TP. HCM"

COMPANY_FULL = "CÔNG TY TNHH PHÁT TRIỂN ĐÀO TẠO GIÁO DỤC THÀNH CÔNG"
COMPANY_SHORT = "WeWin Education"
COMPANY_EN = "WIN EDUCATION TRAINING DEVELOPMENT COMPANY LIMITED"
MST = "0312761641"

# Thay thế toàn cục (không phân biệt hoa thường một số biến thể)
GLOBAL_REPLACEMENTS: list[tuple[str, str]] = [
    ("Nguyễn Trần Minh Thư", STUDENT_NAME),
    ("NGUYỄN TRẦN MINH THƯ", STUDENT_NAME),
    ("225053306", STUDENT_ID),
    ("Công ty TNHH Giải pháp Phần mềm Tường Minh", COMPANY_FULL.title().replace("Tnhh", "TNHH").replace("Đào Tạo", "Đào tạo").replace("Giáo Dục", "Giáo dục").replace("Thành Công", "Thành công")),
    ("Công Ty TNHH Giải Pháp Phần Mềm Tường Minh", COMPANY_FULL.title().replace("Tnhh", "TNHH")),
    ("CÔNG TY TNHH GIẢI PHÁP PHẦN MỀM TƯỜNG MINH", COMPANY_FULL),
    ("Công ty TNHH Giải Pháp Phần Mềm Tường Minh", "Công ty TNHH Phát triển Đào tạo Giáo dục Thành Công"),
    ("TMA Solutions", COMPANY_SHORT),
    ("TMA Solution", COMPANY_SHORT),
    ("TMA Technology Group", COMPANY_SHORT),
    ("TMA", COMPANY_SHORT),
    ("Trần Phú Quý", CBHD),
    ("Frontend Intern", "Full-stack Developer"),
    ("Thực tập sinh Frontend", "Full-stack Developer"),
    ("thực tập Frontend", "thực tập full-stack"),
    ("vai trò Frontend", "vai trò full-stack developer"),
    ("vai trò thực tập Frontend", "vai trò full-stack developer"),
    ("Lab 6 thuộc Công ty TNHH Phát triển Đào tạo Giáo dục Thành công", "Công ty TNHH Phát triển Đào tạo Giáo dục Thành công"),
]

# Nội dung đoạn văn theo index (từ inspect)
PARAGRAPH_OVERRIDES: dict[int, str] = {
    12: f"TẠI {COMPANY_FULL}",
    45: f"TẠI {COMPANY_FULL}",
    46: f"                 GVHD\t: {GVHD}",
    47: f"CBHD THỰC TẾ\t: {CBHD}",
    63: f"Họ tên sinh viên: {STUDENT_NAME.title()}\tMã SV: {STUDENT_ID}\t",
    65: f"Đơn vị thực tập: Công ty TNHH Phát triển Đào tạo Giáo dục Thành công (WeWin Education), {INTERNSHIP_SITE}\t",
    66: f"Tên đề tài: Báo cáo thực tập tốt nghiệp tại {COMPANY_FULL.title().replace('Tnhh', 'TNHH')}",
    72: (
        f"Tôi cũng xin chân thành cảm ơn anh {CBHD}, cán bộ hướng dẫn tại Công ty TNHH Phát triển "
        f"Đào tạo Giáo dục Thành công (WeWin Education), đã nhiệt tình hướng dẫn, chia sẻ kinh nghiệm "
        f"thực tế, tạo điều kiện thuận lợi và hỗ trợ tôi trong suốt thời gian thực tập tại doanh nghiệp. "
        f"Những trải nghiệm thực tế tại công ty đã giúp tôi hiểu rõ hơn về môi trường làm việc chuyên nghiệp, "
        f"đồng thời có cơ hội vận dụng các kiến thức đã học vào thực tiễn."
    ),
    73: (
        f"Bên cạnh đó, tôi xin gửi lời cảm ơn đến Ban lãnh đạo cùng toàn thể anh/chị nhân viên "
        f"Công ty TNHH Phát triển Đào tạo Giáo dục Thành công (WeWin Education) đã tạo điều kiện "
        f"thuận lợi để tôi được học hỏi, trải nghiệm và hoàn thành tốt chương trình thực tập."
    ),
    116: "Hình  1.1. Sơ đồ cơ cấu hoạt động chính tại WeWin Education\t10",
    117: "Hình  1.2. Giao diện cổng thông tin phụ huynh (Parent Portal)\t12",
    118: "Hình  2.1. Quy trình thực hiện công việc phát triển web\t14",
    120: "Bảng 1.1. Các lĩnh vực hoạt động và dịch vụ cung cấp của WeWin Education\t8",
    121: "Bảng 1.2. Các công nghệ sử dụng trong phát triển sản phẩm web\t11",
    128: (
        "Công ty TNHH Phát triển Đào tạo Giáo dục Thành công (thương hiệu WeWin Education) hoạt động "
        "trong lĩnh vực đào tạo và hỗ trợ giáo dục tại TP. Hồ Chí Minh. Doanh nghiệp chuyên đào tạo "
        "tiếng Anh, luyện thi chứng chỉ Cambridge và IELTS, đồng thời triển khai các chương trình tư vấn "
        "du học và phát triển sản phẩm web phục vụ trường học đối tác cùng học viên nội bộ. "
        "Với định hướng ứng dụng công nghệ vào giáo dục, WeWin tạo môi trường phù hợp để sinh viên "
        "ngành Công nghệ Thông tin thực hành phát triển phần mềm web trong bối cảnh nghiệp vụ giáo dục thực tế."
    ),
    130: (
        f"Trong thời gian thực tập từ ngày {INTERNSHIP_START} đến {INTERNSHIP_END} tại cơ sở "
        f"{INTERNSHIP_SITE} ({COMPANY_SHORT}), tôi tham gia chương trình thực tập với vai trò "
        "full-stack developer. Nội dung thực tập tập trung vào thiết kế và xây dựng website bán cho "
        "các trường học đối tác, đồng thời phát triển cổng thông tin nội bộ dành cho học sinh của công ty. "
        "Công việc bao gồm phân tích yêu cầu giao diện, xây dựng trang web responsive, kết nối dữ liệu "
        "từ hệ thống phía máy chủ và hoàn thiện trải nghiệm người dùng cho phụ huynh, giáo viên và học viên."
    ),
    134: (
        "Chương 1. Giới thiệu doanh nghiệp: Trình bày tổng quan về Công ty TNHH Phát triển Đào tạo "
        "Giáo dục Thành công (WeWin Education), bao gồm thông tin chung, lĩnh vực hoạt động, "
        "quá trình hình thành và phát triển cùng năng lực ứng dụng công nghệ."
    ),
    142: (
        f"{COMPANY_FULL.title().replace('Tnhh', 'TNHH')} (WeWin Education) được thành lập ngày 28/04/2014, "
        f"mã số doanh nghiệp {MST}, do Sở Kế hoạch và Đầu tư TP. Hồ Chí Minh cấp. Trụ sở chính đặt tại "
        "292B Nơ Trang Long, Phường Bình Thạnh, TP. Hồ Chí Minh. Người đại diện theo pháp luật là "
        "bà Thái Thị Thanh Tuyền — nhà sáng lập và hiệu trưởng thương hiệu WeWin Education. "
        "Công ty đang hoạt động ổn định, mở rộng hệ thống cơ sở đào tạo và hợp tác với nhiều trường học "
        "trên địa bàn TP. Hồ Chí Minh."
    ),
    143: (
        "WeWin Education tập trung vào đào tạo tiếng Anh theo lộ trình quốc tế, luyện thi Cambridge "
        "và IELTS cho trẻ em, học sinh, sinh viên. Bên cạnh hoạt động giảng dạy trực tiếp, doanh nghiệp "
        "phát triển phần mềm và cổng thông tin web hỗ trợ theo dõi báo bài, chuyên cần, điểm số và "
        "cập nhật học tập — triển khai cho trường đối tác hoặc dùng nội bộ tại các cơ sở WeWin. "
        "Website chính thức: https://www.wewin.edu.vn/ (truy cập ngày 28/06/2026)."
    ),
    144: (
        "Về mạng lưới hoạt động, WeWin Education có nhiều cơ sở tại TP. Hồ Chí Minh, gồm các địa điểm "
        "tại Quận Bình Thạnh, Quận 3 và các khu vực lân cận (theo thông tin công bố trên website "
        "chương trình du học hè của doanh nghiệp). Công ty cũng có chi nhánh WE WIN và Chi nhánh 1 "
        f"đăng ký theo mã số thuế {MST}-001, {MST}-002."
    ),
    146: (
        "Hệ sinh thái dịch vụ của WeWin Education xoay quanh đào tạo ngoại ngữ, tư vấn du học và "
        "giải pháp công nghệ phục vụ quản lý học tập. Việc kết hợp giảng dạy trực tiếp với nền tảng "
        "web giúp phụ huynh và học viên theo dõi tiến độ học tập thuận tiện hơn. "
        "Các nhóm hoạt động chính được tổng hợp trong Bảng 1.1."
    ),
    147: "Bảng 1.1. Các lĩnh vực hoạt động và dịch vụ cung cấp của WeWin Education",
    149: (
        "WeWin Education ra đời năm 2014 với định hướng trở thành thương hiệu đào tạo tiếng Anh uy tín "
        "tại TP. Hồ Chí Minh. Quá trình phát triển có thể tóm lược qua các giai đoạn:"
    ),
    150: (
        "Giai đoạn 2014–2018: Thành lập và xây dựng nền tảng đào tạo tiếng Anh, luyện thi Cambridge "
        "cho học viên trẻ tuổi; hình thành phương pháp giảng dạy kết hợp giáo viên bản ngữ và trợ giảng Việt Nam."
    ),
    151: (
        "Giai đoạn 2019–2023: Mở rộng hệ thống cơ sở, phát triển chương trình IELTS, du học hè và "
        "các khóa kỹ năng mềm; bắt đầu ứng dụng công nghệ web vào theo dõi học tập cho phụ huynh."
    ),
    152: (
        "Giai đoạn 2024–nay: Đẩy mạnh phát triển sản phẩm web (cổng phụ huynh, hệ thống báo bài) "
        "triển khai cho trường đối tác và học viên nội bộ; hợp tác với nhiều trường học trên địa bàn TP. HCM."
    ),
    154: "Hình  1.1. Mô hình hoạt động chính của WeWin Education",
    156: (
        "WeWin Education ứng dụng công nghệ web để hỗ trợ quản lý và truyền tải thông tin học tập. "
        "Các sản phẩm phần mềm do đội ngũ nội bộ phát triển, tập trung vào giao diện thân thiện, "
        "tương thích thiết bị di động và kết nối dữ liệu qua giao diện lập trình ứng dụng (API). "
        "Các nhóm công nghệ chính được tổng hợp trong Bảng 1.2."
    ),
    157: "Bảng 1.2. Các công nghệ sử dụng trong phát triển sản phẩm web",
    159: (
        "WeWin Education áp dụng mô hình tổ chức gọn, phù hợp quy mô doanh nghiệp đào tạo. "
        "Ban lãnh đạo do bà Thái Thị Thanh Tuyền — Nhà sáng lập kiêm Hiệu trưởng — định hướng chiến lược "
        "và giám sát chất lượng đào tạo. Các bộ phận chính gồm: phòng đào tạo và giảng dạy; "
        "phòng kinh doanh — tư vấn du học; phòng hành chính — nhân sự; và nhóm phát triển sản phẩm web "
        "phụ trách thiết kế, lập trình và triển khai cổng thông tin cho trường đối tác cùng học viên nội bộ."
    ),
    161: "Hình  1.2. Giao diện cổng thông tin phụ huynh (Parent Portal)",
    162: "Vai trò chuyên môn của các bộ phận chính:",
    163: (
        "Phòng đào tạo: Xây dựng chương trình, giáo trình Cambridge/IELTS, tổ chức lớp học "
        "và đánh giá năng lực học viên."
    ),
    164: (
        "Phòng kinh doanh — tư vấn: Tiếp nhận học viên, tư vấn lộ trình học, du học hè "
        "và du học dài hạn; duy trì quan hệ với phụ huynh."
    ),
    165: (
        "Nhóm phát triển web: Phân tích yêu cầu, thiết kế giao diện, lập trình frontend/backend, "
        "kết nối dữ liệu và bảo trì các cổng thông tin dành cho trường đối tác và học viên nội bộ."
    ),
    166: (
        "Phòng hành chính — nhân sự: Quản lý nhân sự, cơ sở vật chất, hỗ trợ vận hành "
        "tại các cơ sở WeWin."
    ),
    167: (
        "Ban giám sát chất lượng: Theo dõi kết quả học tập, phản hồi phụ huynh "
        "và cải tiến quy trình giảng dạy."
    ),
    168: (
        "Đội ngũ giáo viên: Giảng dạy trực tiếp, cập nhật báo bài, điểm danh và nhận xét "
        "học tập — là nguồn dữ liệu cho các hệ thống web."
    ),
    169: (
        "Bộ phận chăm sóc khách hàng: Hỗ trợ phụ huynh sử dụng cổng thông tin, "
        "giải đáp thắc mắc về học phí và lịch học."
    ),
    171: (
        "Kết quả hoạt động của WeWin Education thể hiện qua uy tín đào tạo tiếng Anh, "
        "số lượng học viên đạt chứng chỉ Cambridge/IELTS và mở rộng hợp tác với trường học "
        "trên địa bàn TP. Hồ Chí Minh. Doanh nghiệp được công nhận chất lượng giảng dạy "
        "(ví dụ bằng khen Sở Giáo dục và Cambridge Assessment theo thông tin công bố trên "
        "KiddiHub, truy cập ngày 28/06/2026)."
    ),
    172: (
        "Song song với đào tạo, WeWin phát triển sản phẩm web như Parent Portal và hệ thống báo bài "
        "mầm non, giúp phụ huynh theo dõi báo bài, chuyên cần, điểm số và cập nhật từ giáo viên "
        "trên một giao diện thống nhất. Việc chuẩn hóa quy trình cập nhật dữ liệu học tập "
        "góp phần nâng cao trải nghiệm phụ huynh và giảm chi phí vận hành thủ công."
    ),
    173: (
        "Nhìn chung, WeWin Education kết hợp thế mạnh đào tạo ngoại ngữ với ứng dụng công nghệ web, "
        "tạo hệ sinh thái giáo dục phù hợp xu hướng số hóa. Điều này tạo điều kiện cho sinh viên "
        "CNTT thực tập trong môi trường có nghiệp vụ rõ ràng và sản phẩm phần mềm triển khai thực tế."
    ),
    176: (
        f"Trong thời gian thực tập ({INTERNSHIP_START} – {INTERNSHIP_END}), tôi được phân công vai trò full-stack developer, tham gia hai "
        "hướng sản phẩm web: (1) cổng thông tin phụ huynh (Parent Portal) triển khai cho trường "
        "đối tác — sản phẩm thương mại công ty bán cho các trường học; (2) hệ thống báo bài mầm non "
        "WeWin — cổng nội bộ dành cho học sinh và phụ huynh tại cơ sở mầm non của công ty. "
        "Công nghệ sử dụng gồm HTML, CSS, JavaScript ở tầng giao diện và Google Apps Script "
        "ở tầng xử lý dữ liệu, giao tiếp qua giao diện lập trình ứng dụng (API)."
    ),
    177: (
        "Do đặc thù bảo mật dữ liệu học viên và thỏa thuận nội bộ, một số tên trường đối tác "
        "không được nêu chi tiết. Báo cáo tập trung mô tả chức năng hệ thống, quy trình làm việc "
        "và phần công việc trực tiếp tham gia."
    ),
    180: (
        "Công việc được thực hiện theo quy trình: tiếp nhận yêu cầu từ cán bộ phụ trách, "
        "phân tích giao diện và luồng dữ liệu, lập trình trên môi trường phát triển, "
        "kiểm thử trên trình duyệt và thiết bị di động, chỉnh sửa theo phản hồi "
        "và bàn giao phiên bản hoàn thiện."
    ),
    181: "Dự án Parent Portal (Cổng thông tin phụ huynh cho trường đối tác)",
    182: (
        "Parent Portal là ứng dụng web dành cho phụ huynh theo dõi quá trình học của con "
        "tại các trường/trung tâm đối tác của WeWin. Phụ huynh đăng nhập bằng mã học viên "
        "và mã truy cập, sau đó xem tổng quan chuyên cần, điểm số, nhật ký báo bài "
        "và kết quả kiểm tra trên một giao diện thống nhất, tương thích điện thoại."
    ),
    183: (
        "Giao diện được thiết kế theo bộ nhận diện WeWin (xanh #0E4BA9, vàng #E4C28E), "
        "có thanh điều hướng theo từng mục: Tổng quan, Hồ sơ, Chuyên cần, Báo bài, Điểm số. "
        "Dữ liệu được tải từ máy chủ khi đăng nhập; nếu một phần dữ liệu chưa có, "
        "màn hình vẫn hiển thị thông báo phù hợp thay vì báo lỗi toàn trang."
    ),
    184: "Dự án Hệ thống báo bài mầm non WeWin (Cổng nội bộ cho học sinh công ty)",
    185: (
        "Hệ thống báo bài mầm non phục vụ phụ huynh và học sinh tại cơ sở mầm non của WeWin. "
        "Sau khi đăng nhập, phụ huynh xem hồ sơ bé, lịch học trong tháng, thông tin điểm danh "
        "và sức khỏe, nội dung bài học trong ngày, hình ảnh hoạt động và danh sách bài tập về nhà."
    ),
    186: (
        "Giao diện ưu tiên thao tác đơn giản trên điện thoại: lịch tháng cho phép chọn ngày "
        "để xem báo bài tương ứng; phụ huynh đánh dấu hoàn thành bài tập và gửi cập nhật "
        "về hệ thống để giáo viên và nhà trường theo dõi."
    ),
    188: (
        "Giai đoạn đầu tập trung làm quen quy trình công ty, bộ màu và component giao diện WeWin, "
        "đồng thời nắm cách gọi API từ Google Apps Script. Sau đó tham gia lần lượt các hạng mục "
        "trên Parent Portal và hệ thống mầm non theo phân công."
    ),
    189: "Dự án Parent Portal (Cổng thông tin phụ huynh cho trường đối tác)",
    190: "Trang đăng nhập và bảng điều khiển (Dashboard)",
    191: "Gồm màn hình xác thực, khu vực tổng quan và điều hướng chính:",
    192: (
        "Trang đăng nhập cho phép phụ huynh nhập mã học viên và mã truy cập; "
        "hệ thống kiểm tra thông tin qua API và chuyển sang màn hình chính khi hợp lệ, "
        "hoặc hiển thị thông báo lỗi rõ ràng khi sai thông tin hoặc mất kết nối."
    ),
    193: (
        "Khu vực tổng quan hiển thị thông tin học viên đang theo dõi, các chỉ số chuyên cần "
        "(có mặt, vắng, vắng có phép), điểm trung bình và điểm buổi gần nhất. "
        "Thanh bên cho phép chuyển nhanh giữa các mục mà không tải lại toàn trang."
    ),
    194: (
        "Giao diện responsive: trên điện thoại, menu thu gọn; trên máy tính, "
        "bố cục hai cột với sidebar cố định. Trạng thái tải dữ liệu được báo bằng "
        "biểu tượng chờ để người dùng biết hệ thống đang xử lý."
    ),
    195: "Mục Chuyên cần và Báo bài",
    196: "Gồm lịch sử điểm danh và nhật ký học tập theo từng buổi:",
    197: (
        "Mục Chuyên cần liệt kê trạng thái đi học theo ngày dạng bảng, "
        "kèm ghi chú hướng dẫn phụ huynh liên hệ giáo viên khi con vắng có phép."
    ),
    198: (
        "Mục Báo bài cho phép xem từng buổi học: nội dung bài, từ vựng — ngữ pháp, "
        "kỹ năng luyện tập, bài tập về nhà và nhận xét giáo viên. "
        "Phụ huynh chuyển buổi trước/sau bằng nút điều hướng."
    ),
    199: "Mục Điểm số và Kết quả kiểm tra",
    200: "Gồm bảng điểm theo buổi và kết quả bài kiểm tra định kỳ:",
    201: (
        "Bảng điểm theo buổi hiển thị ngày học và điểm tương ứng, "
        "giúp phụ huynh theo dõi xu hướng tiến bộ."
    ),
    202: (
        "Phần kết quả kiểm tra (mock test) tổng hợp tên bài, điểm trung bình "
        "và các điểm thành phần; kèm đoạn nhận xét tổng kết của giáo viên."
    ),
    203: (
        "Footer hiển thị thông tin liên hệ WeWin (hotline, địa chỉ các cơ sở) "
        "theo mẫu thống nhất khi triển khai cho trường đối tác."
    ),
    204: "Dự án Hệ thống báo bài mầm non WeWin",
    205: "Trang đăng nhập và Hồ sơ bé",
    206: "Gồm xác thực phụ huynh và hiển thị thông tin học viên:",
    207: (
        "Trang đăng nhập dùng tên đăng nhập và mật khẩu; sau khi xác thực thành công, "
        "hiển thị avatar, họ tên, lớp, biệt danh và thông tin phụ huynh (ba/mẹ)."
    ),
    208: (
        "Lịch học trong tháng dạng lưới seven cột; chọn ngày để tải báo bài tương ứng. "
        "Ngày được chọn được đánh dấu nổi bật trên lịch."
    ),
    209: (
        "Chi tiết điểm danh và sức khỏe hiển thị trong khung thông tin riêng; "
        "nội dung thay đổi theo ngày được chọn trên lịch."
    ),
    210: "Bài học, hình ảnh hoạt động và Bài tập về nhà",
    211: "Gồm nội dung báo bài theo ngày và cập nhật tiến độ bài tập:",
    212: (
        "Mục Bài học hiển thị nội dung giảng dạy trong ngày; "
        "bên dưới là gallery hình ảnh hoạt động cuộn ngang trên mobile."
    ),
    213: (
        "Danh sách bài tập về nhà dạng checkbox; phụ huynh đánh dấu hoàn thành "
        "và bấm cập nhật để gửi trạng thái về hệ thống. "
        "Kết quả lưu thành công hoặc thất bại được thông báo rõ ràng."
    ),
    217: f"Để tham gia phát triển web tại {COMPANY_SHORT}, cần trang bị các yêu cầu sau:",
    218: (
        "Về kiến thức: Nắm HTML, CSS và JavaScript; hiểu responsive design "
        "và cách giao tiếp client — server qua API REST/JSON."
    ),
    219: (
        "Về kỹ năng: Thiết kế giao diện theo mockup; debug trên trình duyệt; "
        "làm việc với Git hoặc quy trình quản lý phiên bản tương đương."
    ),
    220: (
        "Về tư duy: Phân tích yêu cầu nghiệp vụ giáo dục (báo bài, chuyên cần, điểm số); "
        "tối ưu trải nghiệm phụ huynh trên mobile."
    ),
    221: (
        "Về thái độ: Chủ động trao đổi khi chưa rõ yêu cầu; bảo mật thông tin học viên; "
        "tuân thủ nội quy và quy trình công ty."
    ),
    224: (
        "Làm quen phát triển web full-stack: thiết kế giao diện, gọi API "
        "và xử lý dữ liệu hiển thị cho phụ huynh."
    ),
    225: (
        "Nắm quy trình nhận yêu cầu — lập trình — kiểm thử — chỉnh sửa — bàn giao "
        "trong môi trường doanh nghiệp giáo dục."
    ),
    226: (
        "Rèn kỹ năng tối ưu giao diện responsive và chuẩn hóa bộ màu — component "
        "theo nhận diện WeWin."
    ),
    227: (
        "Biết cách tổ chức mã nguồn HTML/CSS/JS rõ ràng, dễ bảo trì "
        "khi mở rộng tính năng cho nhiều trường đối tác."
    ),
    229: (
        "Giai đoạn đầu còn lúng túng khi kết nối API và xử lý trạng thái tải dữ liệu, "
        "một số màn hình phải chỉnh sửa nhiều lần sau phản hồi."
    ),
    230: (
        "Ước lượng thời gian cho từng hạng mục giao diện chưa thật chính xác, "
        "ảnh hưởng tiến độ khi phát sinh yêu cầu bổ sung."
    ),
    231: (
        "Kinh nghiệm kiểm thử tự động và tối ưu hiệu năng ứng dụng web quy mô lớn "
        "vẫn ở mức cơ bản."
    ),
    234: (
        "Củng cố JavaScript và cách gọi API; chủ động hỏi cán bộ hướng dẫn "
        "khi gặp lỗi dữ liệu hoặc luồng nghiệp vụ chưa rõ."
    ),
    235: (
        "Phân rã công việc và ước lượng thời gian chi tiết hơn ngay từ đầu mỗi hạng mục."
    ),
    236: (
        "Tìm hiểu thêm kiểm thử giao diện và tối ưu tải trang trên thiết bị di động."
    ),
    240: (
        f"Qua thời gian thực tập từ {INTERNSHIP_START} đến {INTERNSHIP_END} tại Công ty TNHH Phát triển "
        f"Đào tạo Giáo dục Thành công ({COMPANY_SHORT}, {INTERNSHIP_SITE}), tôi được phân công vai trò full-stack developer, tham gia phát triển "
        "Parent Portal cho trường đối tác và hệ thống báo bài mầm non nội bộ. "
        "Công việc bám sát nghiệp vụ giáo dục thực tế: theo dõi báo bài, chuyên cần, "
        "điểm số và cập nhật học tập cho phụ huynh."
    ),
    241: (
        "Về kết quả, đã tham gia xây dựng giao diện đăng nhập, dashboard tổng quan, "
        "các mục chuyên cần — báo bài — điểm số trên Parent Portal; "
        "đồng thời hoàn thiện luồng đăng nhập, lịch tháng, báo bài và bài tập về nhà "
        "trên hệ thống mầm non. Qua đó nắm vững hơn cách thiết kế web responsive, "
        "kết nối API và chuẩn hóa giao diện theo nhận diện thương hiệu."
    ),
    242: (
        "Bên cạnh chuyên môn, quá trình thực tập giúp làm quen môi trường làm việc "
        "theo yêu cầu thực tế: nhận brief, triển khai từng màn hình, kiểm thử trên thiết bị, "
        "chỉnh sửa theo phản hồi và bàn giao. Việc trao đổi thường xuyên với cán bộ hướng dẫn "
        "góp phần rèn kỹ năng giao tiếp và quản lý thời gian."
    ),
    243: (
        f"Nhìn chung, kỳ thực tập đáp ứng yêu cầu chương trình thực tập tốt nghiệp, "
        f"góp phần vận dụng kiến thức lập trình web vào sản phẩm giáo dục thực tế. "
        f"Tôi xin chân thành cảm ơn {COMPANY_SHORT}, giảng viên hướng dẫn {GVHD}, "
        f"cán bộ hướng dẫn thực tế anh {CBHD} và các anh chị đồng nghiệp đã tạo điều kiện "
        f"trong suốt quá trình thực tập."
    ),
    245: "Mozilla Developer Network (2025), HTML, CSS và JavaScript — tài liệu tham khảo web, https://developer.mozilla.org",
    246: "Google (2025), Apps Script — Tài liệu dịch vụ Google Workspace, https://developers.google.com/apps-script",
    247: (
        f"WeWin Education (2026), Website chính thức, https://www.wewin.edu.vn/, "
        f"truy cập ngày 28/06/2026"
    ),
    248: (
        f"MaSoThue.com (2026), Thông tin doanh nghiệp MST {MST}, "
        f"https://masothue.com/0312761641-cong-ty-tnhh-phat-trien-dao-tao-giao-duc-thanh-cong, "
        f"truy cập ngày 28/06/2026"
    ),
    249: (
        "KiddiHub (2025), [REVIEW] Trung Tâm Tiếng Anh WeWin Education — Nơ Trang Long, "
        "https://wewinnotranglong.kiddihub.com/, truy cập ngày 28/06/2026"
    ),
}

TABLE_1_1 = [
    ["Lĩnh vực", "Mô tả khái quát", "Đối tượng phục vụ"],
    [
        "Đào tạo tiếng Anh",
        "Luyện thi Cambridge, IELTS; giảng dạy kết hợp giáo viên bản ngữ và trợ giảng.",
        "Trẻ em, học sinh, sinh viên.",
    ],
    [
        "Tư vấn du học",
        "Tư vấn lộ trình du học, tổ chức chương trình du học hè.",
        "Phụ huynh, học sinh.",
    ],
    [
        "Phần mềm giáo dục",
        "Phát triển cổng thông tin web (Parent Portal, báo bài) cho trường đối tác và nội bộ.",
        "Trường học đối tác, phụ huynh WeWin.",
    ],
    [
        "Kỹ năng mềm",
        "Đào tạo kỹ năng sống, kỹ năng mềm, hoạt động ngoại khóa.",
        "Học viên các độ tuổi.",
    ],
    [
        "Hợp tác trường học",
        "Triển khai chương trình và giải pháp web tại các trường trên địa bàn TP.HCM.",
        "Trường tiểu học, THCS, trung tâm Anh ngữ.",
    ],
]

TABLE_1_2 = [
    ["Nhóm công nghệ", "Trọng tâm ứng dụng"],
    [
        "Frontend web",
        "HTML, CSS (responsive), JavaScript — giao diện Parent Portal và báo bài mầm non.",
    ],
    [
        "Backend / API",
        "Google Apps Script xử lý đăng nhập, truy vấn và cập nhật dữ liệu học tập qua API.",
    ],
    [
        "Thiết kế giao diện",
        "Bộ màu và component theo nhận diện WeWin; tối ưu mobile-first.",
    ],
    [
        "Quản lý phiên bản",
        "Theo dõi thay đổi mã nguồn, phối hợp khi triển khai cho nhiều trường.",
    ],
]

ABBREV_TABLE = [
    ["STT", "Chữ viết tắt", "Từ gốc tiếng Anh", "Chú thích"],
    ["1", "API", "Application Programming Interface", "Cách thức phần mềm giao tiếp và trao đổi dữ liệu"],
    ["2", "UI", "User Interface", "Giao diện người dùng thao tác trực tiếp"],
    ["3", "HTML", "HyperText Markup Language", "Ngôn ngữ đánh dấu cấu trúc trang web"],
    ["4", "CSS", "Cascading Style Sheets", "Ngôn ngữ định dạng giao diện và bố cục"],
    ["5", "JS", "JavaScript", "Ngôn ngữ lập trình phía trình duyệt"],
    ["6", "REST", "Representational State Transfer", "Kiểu kiến trúc API phổ biến trên web"],
    ["7", "JSON", "JavaScript Object Notation", "Định dạng trao đổi dữ liệu text"],
    ["8", "GAS", "Google Apps Script", "Nền tảng script của Google để xử lý dữ liệu và API"],
    ["9", "Cambridge", "Cambridge English", "Hệ thống chứng chỉ tiếng Anh quốc tế"],
    ["10", "IELTS", "International English Language Testing System", "Kỳ thi đánh giá năng lực tiếng Anh"],
    ["11", "NDA", "Non-Disclosure Agreement", "Thỏa thuận không tiết lộ thông tin"],
    ["12", "TP.HCM", "Thành phố Hồ Chí Minh", "Địa bàn hoạt động chính của doanh nghiệp"],
]


def set_paragraph_text(paragraph, text: str) -> None:
    if paragraph.runs:
        paragraph.runs[0].text = text
        for run in paragraph.runs[1:]:
            run.text = ""
    else:
        paragraph.text = text


def replace_in_text(text: str) -> str:
    for old, new in GLOBAL_REPLACEMENTS:
        text = text.replace(old, new)
    # biến thể còn sót
    text = re.sub(r"\bTMA\b", COMPANY_SHORT, text)
    text = re.sub(r"CIS \(Hệ thống Giám sát Video Thông minh\)", "Parent Portal (Cổng thông tin phụ huynh)", text)
    text = re.sub(r"SolaceCare \(Hệ thống chăm sóc người cao tuổi\)", "Hệ thống báo bài mầm non WeWin", text)
    text = re.sub(r"Dự án CIS.*", "Dự án Parent Portal (Cổng thông tin phụ huynh cho trường đối tác)", text)
    text = re.sub(r"Dự án SolaceCare.*", "Dự án Hệ thống báo bài mầm non WeWin", text)
    text = re.sub(r"Angular Documentation \(2025\).*", PARAGRAPH_OVERRIDES[245], text)
    text = re.sub(r"RxJS Documentation \(2025\).*", PARAGRAPH_OVERRIDES[246], text)
    text = re.sub(r"PrimeNG \(2025\).*", PARAGRAPH_OVERRIDES[247], text)
    text = re.sub(r"TMA Solutions \(2025\).*", PARAGRAPH_OVERRIDES[248], text)
    text = re.sub(r"Tài liệu đặc tả yêu cầu kỹ thuật và API dự án CIS.*", PARAGRAPH_OVERRIDES[249], text)
    return text


def fill_table(table, rows: list[list[str]]) -> None:
    while len(table.rows) > len(rows):
        table._tbl.remove(table.rows[-1]._tr)
    while len(table.rows) < len(rows):
        table.add_row()
    for ri, row_data in enumerate(rows):
        row = table.rows[ri]
        for ci, cell_text in enumerate(row_data):
            if ci < len(row.cells):
                set_paragraph_text(row.cells[ci].paragraphs[0], cell_text)


def main() -> None:
    doc = Document(SRC)

    for i, p in enumerate(doc.paragraphs):
        if i in PARAGRAPH_OVERRIDES:
            set_paragraph_text(p, PARAGRAPH_OVERRIDES[i])
        elif p.text.strip():
            set_paragraph_text(p, replace_in_text(p.text))

    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                for p in cell.paragraphs:
                    if p.text.strip():
                        set_paragraph_text(p, replace_in_text(p.text))

    fill_table(doc.tables[2], ABBREV_TABLE)
    fill_table(doc.tables[3], TABLE_1_1)
    fill_table(doc.tables[4], TABLE_1_2)

    try:
        doc.save(DST)
        print("Saved:", DST)
    except PermissionError:
        alt = DST.replace(".docx", "_v2.docx")
        doc.save(alt)
        print("Locked. Saved:", alt)


if __name__ == "__main__":
    main()
