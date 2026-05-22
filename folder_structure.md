# CCB_system — Cấu trúc thư mục

Tài liệu này mô tả ngắn gọn vai trò của từng thư mục chính trong workspace.

## Tổng quan

- CCB_API: backend ASP.NET Core Web API, xử lý nghiệp vụ, dữ liệu, auth, và trả API cho frontend.
- CCB_WEB: frontend, nơi chứa tài liệu và prompt cho giao diện web/admin.
- .git: metadata Git để quản lý lịch sử source code.
- prompt_ai_agent.md: prompt chung để AI hiểu context dự án khi hỗ trợ coding.
- SETUP_GUIDE.md: hướng dẫn cài đặt, cấu hình môi trường và chạy dự án.
- folder_structure.md: tài liệu giúp người mới nhanh nắm cấu trúc hệ thống.

## Chi tiết các thư mục

### CCB_API

Backend cho toàn hệ thống.

- bin: output build/debug, chứa file build tạm khi chạy.
- obj: output trung gian của build, phục vụ quá trình biên dịch.
- Controllers: định nghĩa REST endpoints, nhận request và trả response.
- Constants: tập trung các hằng số mã lỗi, message key, success key để đồng bộ toàn hệ thống.
- Models: entity ánh xạ bảng trong database.
- DTOs: dữ liệu vào/ra giữa client và API, giúp tách entity khỏi contract public.
- Services: xử lý nghiệp vụ chính, gọi repository và helper.
- Repositories: lớp truy cập dữ liệu, tách logic DB khỏi service.
- Data: AppDbContext và cấu hình entity (EF Core).
- Filters: xử lý nâng cao cho response hoặc pipeline (enrich, normalize).
- doc: tài liệu kỹ thuật backend, quy ước và guideline nội bộ.
- i18n: từ điển message key để frontend map sang ngôn ngữ (fallback khi cần).
- Mappings: cấu hình AutoMapper giữa entity và DTO.
- Helpers: tiện ích JWT, password, slug, pagination, xử lý lỗi DB.
- Middleware: middleware hệ thống như exception, audit, logging.
- tests: script và dữ liệu test API, phục vụ kiểm thử nhanh.
- Validators: FluentValidation cho request đầu vào.
- Migrations: lịch sử migration của EF Core.
- Properties: cấu hình launchSettings cho môi trường dev.
- CCB_API.csproj: cấu hình project .NET và dependency.
- CCB_API.http: test nhanh API trong VS Code.
- appsettings.json: cấu hình hệ thống (prod).
- appsettings.Development.json: cấu hình dev local.
- Program.cs: cấu hình DI, middleware và pipeline.

### CCB_WEB

Frontend cho hệ thống (giao diện và admin).

- doc: tài liệu UI và prompt cho frontend.
	- .agents: cấu hình skills để AI dùng khi hỗ trợ frontend.
		- skills: nhóm skill phục vụ frontend.
			- frontend-design: guideline thiết kế UI.
			- shadcn: guideline sử dụng shadcn/ui.
	- admin: prompt và tài liệu cho UI admin (CRUD, table, layout).

## Gợi ý cập nhật

- Khi thêm module mới, nên bổ sung ghi chú trong doc liên quan.
- Đảm bảo tài liệu luôn phản ánh đúng các thư mục đang có.
