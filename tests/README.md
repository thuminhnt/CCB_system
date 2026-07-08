# tests/

Kiểm thử **xuyên hệ thống** (không thuộc riêng backend hay frontend). Ngang hàng `CCB_API/`, `CCB_WEB/`, `doc/`.

| Thư mục | Loại | Nội dung |
|---------|------|----------|
| `api/` | Black-box API (HTTP) | Script PowerShell bắn request thẳng vào CCB API đang chạy (`localhost:5062`) |
| `e2e/` | End-to-end FE → BE | Kịch bản chạy qua UI thật (frontend gọi backend) — Playwright/Cypress |

## Nguyên tắc đặt test

- **API/E2E black-box** (gọi qua HTTP / UI, không tham chiếu source): đặt tại đây (`tests/`).
- **Unit test .NET** (xUnit, bám code backend): đặt cạnh backend dạng project riêng `CCB_API.Tests/` (tham chiếu `.csproj`), **không** để trong `tests/`.

Chi tiết chạy: xem `README.md` trong từng thư mục con.
