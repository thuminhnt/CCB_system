# E2E tests (FE → BE)

Kiểm thử end-to-end qua giao diện thật: frontend (`CCB_WEB`) gọi backend (`CCB_API`).

> Chưa có kịch bản. Thêm framework (Playwright/Cypress) và test vào đây khi bắt đầu.

## Điều kiện chạy (dự kiến)

```powershell
# Backend
cd CCB_API
dotnet run --urls "http://localhost:5062"

# Frontend
cd CCB_WEB
npm run dev   # http://localhost:5173

# E2E (terminal khác, từ repo root)
cd tests/e2e
# npx playwright test   (sau khi cài)
```

Tài khoản seed: `admin@ccb.vn` / `veteran@ccb.vn` / `user@ccb.vn` — mật khẩu `123456`.
