# API integration tests

Script kiểm thử HTTP trực tiếp tới CCB API (development).

## Chạy test

```powershell
# API phải đang chạy trước
cd ..\..
dotnet run --urls "http://localhost:5062"

# Terminal khác
cd tests/api
powershell -ExecutionPolicy Bypass -File .\test_all_apis.ps1
```

## Output

- `test_results.json` — kết quả chi tiết từng case
- `api_test_report.md` — báo cáo tổng hợp

## Lưu ý

- Case **Register new user** (1.4) đã **comment** — tránh tạo thêm user `test_*@ccb.vn` trong DB mỗi lần chạy test.
- Trang admin Users: đăng nhập `admin@ccb.vn` / `123456` tại frontend — không cần chạy script test để có dữ liệu hiển thị.
