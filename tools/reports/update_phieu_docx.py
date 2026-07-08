# -*- coding: utf-8 -*-
from docx import Document

DOC_PATH = r"e:\Chienbinh\LeTrongTin_225053822.docx"
OUTPUT_PATH = r"e:\Chienbinh\LeTrongTin_225053822.docx"

WEEKS = [
    (
        "27/04/2026-\n03/05/2026",
        "Nghiên cứu yêu cầu của đề tài, xác định phạm vi hệ thống và các phân hệ quản lý "
        "cốt lõi, bao gồm quản lý hồ sơ cựu chiến binh, đơn vị, địa phương, giai đoạn lịch sử, "
        "kết nối cộng đồng và các hoạt động gặp mặt, tri ân, hội nghị. Khảo sát yêu cầu phân "
        "quyền đối với từng nhóm người dùng. ",
    ),
    (
        "04/05/2026-\n10/05/2026",
        "Thiết kế cơ sở dữ liệu và kiến trúc hệ thống theo mô hình nhiều lớp. Thiết kế sơ đồ "
        "Use Case và xây dựng giao diện mẫu cho hệ thống quản trị và cổng thông tin cựu chiến binh. ",
    ),
    (
        "11/05/2026-\n17/05/2026",
        "Xây dựng hệ thống Backend theo phương pháp Code First. Triển khai các chức năng quản lý "
        "danh mục nền và quản lý hồ sơ cựu chiến binh. Kiểm thử các chức năng thông qua công cụ "
        "hỗ trợ kiểm thử API. ",
    ),
    (
        "18/05/2026-\n24/05/2026",
        "Xây dựng chức năng đăng ký, đăng nhập và xác thực người dùng theo vai trò. Hoàn thiện "
        "chức năng quản lý người dùng, hồ sơ cá nhân và cơ chế phân quyền cho từng nhóm đối tượng "
        "sử dụng hệ thống. ",
    ),
    (
        "25/05/2026-\n31/05/2026",
        "Phát triển giao diện quản trị cho các chức năng cốt lõi của hệ thống như quản lý người "
        "dùng, hồ sơ cựu chiến binh, đơn vị, địa phương và giai đoạn lịch sử. Hoàn thiện việc "
        "kết nối giữa giao diện và hệ thống Backend. ",
    ),
    (
        "01/06/2026-\n07/06/2026",
        "Xây dựng các chức năng quản lý hoạt động cộng đồng, bao gồm tạo và quản lý sự kiện, đăng "
        "ký tham gia, theo dõi danh sách người tham gia và quản lý thông tin về quá trình công "
        "tác, thành tích của cựu chiến binh. ",
    ),
    (
        "08/06/2026-\n14/06/2026",
        "Phát triển giao diện cho các chức năng hoạt động cộng đồng và cổng thông tin dành cho "
        "cựu chiến binh. Hoàn thiện chức năng xem sự kiện, đăng ký tham gia và theo dõi trạng "
        "thái đăng ký. ",
    ),
    (
        "15/06/2026-\n21/06/2026",
        "Hoàn thiện chức năng tra cứu hồ sơ cựu chiến binh theo nhiều tiêu chí. Hoàn thiện các "
        "chức năng cơ bản của hệ thống và thực hiện kiểm thử tích hợp giai đoạn đầu. ",
    ),
    (
        "22/06/2026-\n28/06/2026",
        "Xây dựng các chức năng nâng cao về kết nối cộng đồng, hỗ trợ gợi ý kết nối dựa trên các "
        "đặc điểm chung và theo dõi lịch sử tham gia hoạt động của từng cựu chiến binh. ",
    ),
    (
        "29/06/2026-\n05/07/2026",
        "Xây dựng hệ thống thống kê và báo cáo, bao gồm các biểu đồ, số liệu tổng hợp về cựu "
        "chiến binh, hoạt động cộng đồng và tình hình tham gia. Hoàn thiện trang tổng quan dành "
        "cho quản trị viên và cựu chiến binh. ",
    ),
    (
        "06/07/2026-\n12/07/2026",
        "Hoàn thiện giao diện và trải nghiệm người dùng. Bổ sung chức năng ghi nhận lịch sử thao "
        "tác, tăng cường bảo mật dữ liệu cá nhân, tối ưu hiệu năng hệ thống và triển khai ứng dụng. ",
    ),
    (
        "13/07/2026-\n19/07/2026",
        "Thực hiện kiểm thử tổng thể toàn bộ hệ thống, đánh giá kết quả triển khai, chuẩn bị dữ "
        "liệu phục vụ giai đoạn phát triển tiếp theo và hoàn thiện báo cáo chuyên đề/khóa luận. ",
    ),
]


def set_cell_text(cell, text: str) -> None:
    paragraphs = cell.paragraphs
    if not paragraphs:
        cell.text = text
        return

    paragraph = paragraphs[0]
    if paragraph.runs:
        paragraph.runs[0].text = text
        for run in paragraph.runs[1:]:
            run.text = ""
    else:
        paragraph.text = text

    for extra in paragraph._element.xpath("./w:p[position()>1]"):
        extra.getparent().remove(extra)

    for paragraph in paragraphs[1:]:
        paragraph._element.getparent().remove(paragraph._element)


def main() -> None:
    doc = Document(DOC_PATH)

    table_weeks_1_4 = doc.tables[1]
    for row_index, (date_text, content) in enumerate(WEEKS[:4], start=1):
        row = table_weeks_1_4.rows[row_index]
        set_cell_text(row.cells[1], date_text + " ")
        set_cell_text(row.cells[2], content)

    table_weeks_5_12 = doc.tables[2]
    for row_index, (date_text, content) in enumerate(WEEKS[4:], start=1):
        row = table_weeks_5_12.rows[row_index]
        set_cell_text(row.cells[1], date_text + " ")
        set_cell_text(row.cells[2], content)

    try:
        doc.save(OUTPUT_PATH)
        print("Updated successfully:", OUTPUT_PATH)
    except PermissionError:
        fallback = OUTPUT_PATH.replace(".docx", "_updated.docx")
        doc.save(fallback)
        print("Original file is locked. Saved to:", fallback)


if __name__ == "__main__":
    main()
