# E2E tests (FE → BE)

Kiểm thử end-to-end qua giao diện thật: frontend (`CCB_WEB`) gọi backend (`CCB_API`).

## Chạy

```powershell
# 1) API — phải khớp VITE_API_URL trong CCB_WEB/.env (mặc định :5112)
cd CCB_API
dotnet run

# 2) Frontend
cd CCB_WEB
npm run dev   # http://localhost:5173

# 3) E2E
cd tests/e2e
npm install
npx playwright install chromium   # lần đầu
npx playwright test
```

Tài khoản seed: `admin@ccb.vn` / `veteran@ccb.vn` / `user@ccb.vn` — mật khẩu `123456`.

## File

| File | Mô tả |
|------|--------|
| `portal-smoke.spec.ts` | 9 route sidebar + login user/admin |
| `playwright.config.ts` | baseURL `http://localhost:5173` |
| `../ui_e2e_chuong4.md` | Báo cáo kết quả lần chạy gần nhất |
