# API integration tests

Script kiểm thử HTTP trực tiếp tới CCB API (development). Chạy từ **repo root**.

## Chạy test

```powershell
# 1) API phải đang chạy trước (terminal 1)
cd CCB_API
dotnet run
# (mặc định http://localhost:5112 — khớp launchSettings + VITE_API_URL)

# 2) Chạy script test (terminal 2, từ repo root)
cd tests/api
powershell -ExecutionPolicy Bypass -File .\test_all_apis.ps1
```

## Output

- `test_results.json` — kết quả chi tiết từng case
- `api_test_report.md` — báo cáo tổng hợp

## Lưu ý

- Case **Register new user** (1.4) đã **comment** — tránh tạo thêm user `test_*@ccb.vn` trong DB mỗi lần chạy test.
- Trang admin Users: đăng nhập `admin@ccb.vn` / `123456` tại frontend — không cần chạy script test để có dữ liệu hiển thị.
