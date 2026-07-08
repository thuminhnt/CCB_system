# -*- coding: utf-8 -*-
"""Generate weekly progress Word report for CCB System."""

from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt
from docx.oxml.ns import qn


def set_run_font(run, name="Times New Roman", size=13, bold=False):
    run.font.name = name
    run.font.size = Pt(size)
    run.font.bold = bold
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)


def add_heading(doc, text, level=1):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(12)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(text)
    sizes = {1: 14, 2: 13}
    set_run_font(run, size=sizes.get(level, 13), bold=True)
    return p


def add_bullet(doc, text, bold_prefix=None):
    p = doc.add_paragraph(style="List Bullet")
    p.paragraph_format.left_indent = Cm(1)
    p.paragraph_format.space_after = Pt(3)
    if bold_prefix:
        r1 = p.add_run(bold_prefix)
        set_run_font(r1, bold=True)
        r2 = p.add_run(text)
        set_run_font(r2)
    else:
        r = p.add_run(text)
        set_run_font(r)


def add_body(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.first_line_indent = Cm(1)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.line_spacing = 1.15
    run = p.add_run(text)
    set_run_font(run)
    return p


def add_blank_section(doc, lines=6):
    for _ in range(lines):
        p = doc.add_paragraph()
        p.paragraph_format.space_after = Pt(12)
        run = p.add_run(" ")
        set_run_font(run)


def main():
    out = Path(__file__).resolve().parent / "BAO_CAO_TUAN_CCB_SYSTEM.docx"
    doc = Document()

    for section in doc.sections:
        section.top_margin = Cm(2.5)
        section.bottom_margin = Cm(2.5)
        section.left_margin = Cm(3)
        section.right_margin = Cm(2)

    style = doc.styles["Normal"]
    style.font.name = "Times New Roman"
    style.font.size = Pt(13)
    style._element.rPr.rFonts.set(qn("w:eastAsia"), "Times New Roman")

    # Title
    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    tr = title.add_run("BÁO CÁO TIẾN ĐỘ TUẦN\nHỆ THỐNG QUẢN LÝ CỘNG ĐỒNG CCB")
    set_run_font(tr, size=14, bold=True)

    sub = doc.add_paragraph()
    sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sr = sub.add_run(f"(Tuần báo cáo: …… / …… / {date.today().year})")
    set_run_font(sr, size=13)

    doc.add_paragraph()

    # Section 1
    add_heading(doc, "I. CÁC CHỨC NĂNG ĐÃ LÀM ĐƯỢC")

    add_body(
        doc,
        "Dự án xây dựng một website phục vụ hai mục đích song song: (1) quản lý và kết nối cộng đồng "
        "cựu chiến binh (CCB), và (2) cung cấp cổng thông tin lịch sử số để tra cứu, tìm hiểu các sự kiện "
        "lịch sử và tư liệu liên quan. Phần mềm gồm phía máy chủ (API) xử lý dữ liệu và phía giao diện web "
        "mà người dùng truy cập trên trình duyệt. Đến thời điểm báo cáo, nhóm đã hoàn thành các phân hệ sau:"
    )

    add_heading(doc, "1. Hạ tầng dùng chung", level=2)
    add_body(
        doc,
        "Trước khi triển khai các chức năng nghiệp vụ, hệ thống được xây dựng nền tảng dùng chung để mọi "
        "người dùng — quản trị viên, cựu chiến binh hay người dùng thông thường — đều có thể đăng nhập an toàn "
        "và sử dụng đúng phạm vi quyền hạn của mình. Người dùng có thể tạo tài khoản, đăng nhập, quên và đặt lại "
        "mật khẩu qua email. Sau khi đăng nhập, hệ thống cấp phiên làm việc bảo mật và tự gia hạn phiên khi cần, "
        "tránh việc người dùng phải đăng nhập lại liên tục trong quá trình sử dụng."
    )
    add_body(
        doc,
        "Hệ thống phân chia người dùng thành ba vai trò chính. Quản trị viên (admin) có quyền quản lý toàn bộ "
        "dữ liệu hệ thống. Cựu chiến binh (veteran) được cập nhật hồ sơ cá nhân, tham gia sự kiện cộng đồng và "
        "kết nối với đồng đội. Người dùng thông thường (user) chủ yếu tra cứu thông tin công khai. Mỗi vai trò "
        "chỉ thấy và thao tác được những trang, những chức năng phù hợp với quyền của mình."
    )
    add_body(
        doc,
        "Ngoài ra, hệ thống còn có các tiện ích hỗ trợ vận hành: trang hồ sơ cá nhân để mỗi người xem và chỉnh "
        "sửa thông tin của bản thân; trung tâm thông báo để nhận các cập nhật quan trọng (ví dụ lời mời kết nối, "
        "xác nhận đăng ký sự kiện); kho lưu trữ ảnh và tài liệu để đính kèm vào bài viết, sự kiện hay hồ sơ; "
        "và nhật ký hoạt động (audit log) giúp quản trị viên theo dõi ai đã thực hiện thao tác quan trọng nào "
        "trên hệ thống, phục vụ minh bạch và kiểm soát dữ liệu."
    )

    add_heading(doc, "2. Đề tài 1 — Quản lý và kết nối cộng đồng CCB", level=2)
    add_body(
        doc,
        "Phân hệ thứ nhất tập trung vào việc số hóa thông tin cựu chiến binh và các hoạt động cộng đồng xung "
        "quanh họ. Về phía quản trị, admin có thể quản lý danh sách người dùng và hồ sơ CCB: họ tên, năm sinh, "
        "đơn vị từng phục vụ, khu vực sinh sống, quá trình tham gia các giai đoạn lịch sử, cùng các danh mục "
        "phụ trợ như đơn vị quân sự, địa phương và giai đoạn. Admin cũng tạo và quản lý các sự kiện cộng đồng "
        "(gặp mặt, kỷ niệm, hội thảo…), theo dõi ai đã đăng ký tham gia, và hỗ trợ kết nối giữa các CCB — "
        "ví dụ gợi ý những người cùng đơn vị, cùng chiến trường hoặc cùng khu vực có thể liên hệ với nhau."
    )
    add_body(
        doc,
        "Trang tổng quan (dashboard) dành cho quản trị hiển thị số liệu tổng hợp: có bao nhiêu CCB trong hệ thống, "
        "bao nhiêu hoạt động đang diễn ra, mức độ tham gia của cộng đồng, đồng thời trực quan hóa phân bố CCB "
        "theo tỉnh thành trên bản đồ và dòng thời gian các hoạt động gần đây — giúp người quản lý nắm nhanh "
        "bức tranh chung của cộng đồng."
    )
    add_body(
        doc,
        "Đối với bản thân cựu chiến binh, hệ thống cung cấp một cổng riêng (portal veteran) để họ đăng nhập và "
        "sử dụng các dịch vụ dành cho mình: xem tổng quan hoạt động, cập nhật hồ sơ và quá trình phục vụ, đăng ký "
        "tham gia sự kiện cộng đồng, gửi hoặc chấp nhận lời mời kết nối với đồng đội. Những thao tác này giúp CCB "
        "chủ động duy trì liên lạc và tham gia sinh hoạt cộng đồng mà không cần thông qua quản trị viên cho "
        "từng bước nhỏ."
    )
    add_body(
        doc,
        "Phía công khai, bất kỳ ai truy cập website đều có thể tra cứu danh sách CCB (theo đơn vị, khu vực, "
        "giai đoạn), xem chi tiết hồ sơ từng người, quan sát bản đồ phân bố cộng đồng trên cả nước, đồng thời "
        "xem danh sách sự kiện cộng đồng sắp diễn ra. Người đã có tài khoản có thể đăng ký tham gia trực tiếp "
        "trên trang chi tiết sự kiện. Như vậy, phân hệ này vừa phục vụ quản lý nội bộ, vừa mở một phần thông tin "
        "ra bên ngoài để cộng đồng rộng hơn có thể tìm hiểu và tham gia."
    )

    add_heading(doc, "3. Đề tài 2 — Cổng lịch sử số và quản trị nội dung", level=2)
    add_body(
        doc,
        "Phân hệ thứ hai biến website thành một cổng thông tin lịch sử số, nơi người đọc có thể tìm hiểu các "
        "sự kiện lịch sử tiêu biểu một cách có cấu trúc. Quản trị viên sử dụng công cụ CMS (hệ thống quản trị "
        "nội dung) để soạn thảo sự kiện lịch sử: mô tả bối cảnh, diễn biến, nhân vật liên quan, hình ảnh và tư "
        "liệu đính kèm; quản lý các nhân vật lịch sử (có thể liên kết trực tiếp với hồ sơ CCB nếu người đó vừa "
        "là nhân chứng thực tế); đăng bài viết, tin tức; gắn thẻ (tag) theo giai đoạn, chủ đề, địa danh để "
        "phân loại và tra cứu dễ dàng hơn."
    )
    add_body(
        doc,
        "Sau khi nội dung được xuất bản, người dùng cuối truy cập website sẽ thấy trang chủ giới thiệu tổng quan "
        "cổng thông tin; có thể đọc chi tiết từng sự kiện lịch sử qua đường dẫn thân thiện (slug); duyệt tin "
        "tức và bài viết; tìm kiếm theo từ khóa trên toàn hệ thống; xem thư viện tư liệu số; và trải nghiệm "
        "trang kể chuyện lịch sử tương tác (Story) — hình thức trình bày trực quan, phù hợp với mục tiêu giáo "
        "dục và tuyên truyền lịch sử cho thế hệ trẻ. Các trang nội dung công khai cũng được tối ưu cơ bản cho "
        "công cụ tìm kiếm (SEO), giúp dễ được tìm thấy khi chia sẻ trên mạng."
    )
    add_body(
        doc,
        "Một điểm quan trọng của thiết kế là hai phân hệ trên dùng chung cơ sở dữ liệu và kết nối với nhau: "
        "một CCB trong hệ thống có thể được giới thiệu như nhân vật lịch sử trên trang sự kiện; bài viết có "
        "thể liên kết tới hoạt động cộng đồng đang diễn ra. Nhờ vậy, thông tin không bị tách rời mà tạo thành "
        "một hệ sinh thái thống nhất: vừa quản lý cộng đồng thực tế, vừa kể câu chuyện lịch sử xung quanh cộng "
        "đồng đó."
    )

    add_heading(doc, "4. Cải tiến giao diện người dùng", level=2)
    add_body(
        doc,
        "Song song với phát triển chức năng, nhóm đã dành thời gian chỉnh sửa giao diện để website dễ sử dụng "
        "và có tính truyền thông hơn. Các trang đăng nhập, đăng ký, quên mật khẩu được thiết kế lại cho rõ ràng "
        "và thống nhất về màu sắc, bố cục. Giao diện cổng người dùng và cổng cựu chiến binh được hoàn thiện: "
        "menu điều hướng, trang tổng quan, bản đồ, tìm kiếm đều được sắp xếp trực quan hơn. Trang kể chuyện "
        "lịch sử (Story) và trang chủ người dùng được cải thiện luồng trải nghiệm — người vào web lần đầu có "
        "thể nhanh chóng hiểu website phục vụ mục đích gì và đi đến nội dung quan tâm. Ngoài ra, nhóm bổ sung "
        "hình ảnh, tư liệu minh họa cho các màn hình công khai, tăng tính sinh động và phù hợp với chủ đề lịch "
        "sử — cộng đồng CCB."
    )

    # Section 2 - blank
    add_heading(doc, "II. TÌNH HÌNH VIẾT BÁO CÁO")
    add_blank_section(doc, lines=8)

    # Section 3
    add_heading(doc, "III. CÁC TÍNH NĂNG SẼ LÀM TRONG TUẦN TỚI")

    plan_intro = doc.add_paragraph()
    pr = plan_intro.add_run(
        "Dự kiến tập trung hoàn thiện các hạng mục còn lại và chuẩn bị nội dung báo cáo đồ án:"
    )
    set_run_font(pr)

    next_items = [
        ("Hoàn thiện đa ngôn ngữ (i18n) trang Landing", " — chuyển hero, thống kê, mô tả tính năng sang hệ thống i18n thay vì hard-code tiếng Việt."),
        ("Nâng cấp Thư viện số (/user/library)", " — mở rộng duyệt media/tư liệu public, liên kết chặt hơn với CMS."),
        ("Tối ưu responsive", " — hoàn thiện hiển thị mobile/tablet cho các trang public và portal user."),
        ("Kiểm thử tích hợp end-to-end", " — chạy API + frontend + PostgreSQL; kiểm tra luồng đăng ký, đăng nhập, đăng ký sự kiện, kết nối CCB."),
        ("Viết và hoàn thiện báo cáo đồ án", " — mô tả kiến trúc hệ thống, use case, sơ đồ CSDL, hướng dẫn cài đặt, kết quả demo."),
        ("(Tuỳ chọn) Tách trang quản lý CCB riêng", " — /admin/veterans tách khỏi /admin/users nếu cần cho demo/báo cáo."),
        ("Sửa lỗi và polish UI", " — xử lý các vấn đề còn lại sau kiểm thử; đồng bộ nội dung seed/demo."),
    ]
    for bold, rest in next_items:
        add_bullet(doc, rest, bold_prefix=bold)

    doc.add_paragraph()
    closing = doc.add_paragraph()
    closing.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    cr = closing.add_run("\n……, ngày …… tháng …… năm ……\n\nNgười báo cáo\n\n\n…………………………")
    set_run_font(cr)

    doc.save(out)
    print(f"Created: {out}")


if __name__ == "__main__":
    main()
