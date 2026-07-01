# -*- coding: utf-8 -*-
import shutil
from docx import Document

TEMPLATE_PATH = r"e:\Chienbinh\LeTrongTin_225053822_updated.docx"
OUTPUT_PATH = r"e:\Chienbinh\LeTrongTin_225053822_dt2.docx"

VI_TITLE = (
    "Tiếng Việt: Xây dựng cổng thông tin lịch sử số và truyền thông cộng đồng cựu "
    "chiến binh dựa trên dữ liệu tích hợp từ hệ thống quản lý cộng đồng "
)
EN_TITLE = (
    "Tiếng Anh: Develop a digital history portal and community communication for "
    "veterans based on integrated data from the community management system  "
)

WEEKS = [
    (
        "20/07/2026-\n26/07/2026",
        "Nghiên cứu yêu cầu của đề tài, xác định phạm vi cổng thông tin lịch sử số và "
        "truyền thông cộng đồng. Phân tích mối quan hệ với hệ thống quản lý thông tin "
        "cựu chiến binh và yêu cầu khai thác, tích hợp dữ liệu giữa hai phân hệ. ",
    ),
    (
        "27/07/2026-\n02/08/2026",
        "Thiết kế cơ sở dữ liệu và kiến trúc hệ thống cho nội dung lịch sử, bài viết, "
        "tư liệu và nhãn phân loại nội dung. Thiết kế sơ đồ trường hợp sử dụng và xây "
        "dựng giao diện mẫu cho cổng thông tin công khai. ",
    ),
    (
        "03/08/2026-\n09/08/2026",
        "Xây dựng phần xử lý phía máy chủ cho quản lý sự kiện lịch sử, nhân vật tiêu "
        "biểu, giai đoạn lịch sử và thư viện hình ảnh, video, tài liệu. Triển khai các "
        "chức năng truy xuất nội dung và kiểm thử trên môi trường thử nghiệm. ",
    ),
    (
        "10/08/2026-\n16/08/2026",
        "Xây dựng phần xử lý phía máy chủ cho quản lý bài viết truyền thông, nhãn phân "
        "loại, tìm kiếm thông tin và liên kết nội dung với sự kiện lịch sử hoặc hoạt "
        "động cộng đồng. ",
    ),
    (
        "17/08/2026-\n23/08/2026",
        "Phát triển giao diện cổng thông tin công khai, bao gồm trang chủ, cấu trúc "
        "điều hướng và bố cục chung cho các chuyên mục hiển thị nội dung. Hoàn thiện "
        "việc kết nối giữa giao diện người dùng và phần xử lý phía máy chủ. ",
    ),
    (
        "24/08/2026-\n30/08/2026",
        "Xây dựng trang giới thiệu chuyên đề cho các sự kiện lịch sử tiêu biểu, bao "
        "gồm giới thiệu tổng quan, bối cảnh lịch sử, diễn biến chính, nhân vật tiêu "
        "biểu và tư liệu minh họa. Triển khai hiển thị dòng thời gian lịch sử. ",
    ),
    (
        "31/08/2026-\n06/09/2026",
        "Phát triển các chuyên mục tin tức, thư viện tư liệu và chức năng tìm kiếm theo "
        "từ khóa, giai đoạn lịch sử và sự kiện. Hoàn thiện hiển thị nội dung lịch sử "
        "dưới dạng có cấu trúc và dễ tra cứu. ",
    ),
    (
        "07/09/2026-\n13/09/2026",
        "Tích hợp dữ liệu từ hệ thống quản lý cộng đồng vào cổng thông tin, bao gồm "
        "thông tin cựu chiến binh, hoạt động gặp mặt, tri ân, hội nghị và tư liệu "
        "thực tế. Thực hiện kiểm thử tích hợp giai đoạn đầu. ",
    ),
    (
        "14/09/2026-\n20/09/2026",
        "Xây dựng hệ thống quản trị nội dung, hỗ trợ gắn nhãn theo giai đoạn, chủ đề, "
        "địa danh và liên kết bài viết với sự kiện lịch sử hoặc hoạt động cộng đồng. ",
    ),
    (
        "21/09/2026-\n27/09/2026",
        "Triển khai các chức năng nâng cao như đề xuất nội dung liên quan, thống kê "
        "lượt xem, số lượng nội dung theo giai đoạn và tối ưu hiển thị trên công cụ "
        "tìm kiếm cho các trang giới thiệu lịch sử. ",
    ),
    (
        "28/09/2026-\n04/10/2026",
        "Hoàn thiện giao diện và trải nghiệm người dùng trên cổng thông tin. Tối ưu "
        "tốc độ tải trang, điều chỉnh hiển thị trên nhiều thiết bị và triển khai ứng "
        "dụng. ",
    ),
    (
        "05/10/2026-\n11/10/2026",
        "Thực hiện kiểm thử tổng thể toàn bộ cổng thông tin, đánh giá kết quả tích hợp "
        "dữ liệu và hoàn thiện báo cáo chuyên đề hoặc khóa luận tốt nghiệp. ",
    ),
]


def set_paragraph_text(paragraph, text: str) -> None:
    if paragraph.runs:
        paragraph.runs[0].text = text
        for run in paragraph.runs[1:]:
            run.text = ""
    else:
        paragraph.text = text


def set_cell_text(cell, text: str) -> None:
    paragraphs = cell.paragraphs
    if not paragraphs:
        cell.text = text
        return

    set_paragraph_text(paragraphs[0], text)
    for paragraph in paragraphs[1:]:
        paragraph._element.getparent().remove(paragraph._element)


def main() -> None:
    shutil.copy2(TEMPLATE_PATH, OUTPUT_PATH)
    doc = Document(OUTPUT_PATH)

    set_paragraph_text(doc.paragraphs[8], VI_TITLE)
    set_paragraph_text(doc.paragraphs[9], EN_TITLE)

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

    doc.save(OUTPUT_PATH)
    print("Created:", OUTPUT_PATH)


if __name__ == "__main__":
    main()
