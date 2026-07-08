# 📋 BÁO CÁO KIỂM THỬ API HỆ THỐNG CCB (Cựu Chiến Binh)

> **Ngày thực hiện:** 2026-05-22  
> **Môi trường:** Development (`http://localhost:5062`)  
> **Database:** PostgreSQL (`ccb_system`)  
> **Framework:** ASP.NET Core + Entity Framework Core  
> **Phương pháp test:** Integration Test — `tests/api/test_all_apis.ps1`

---

## 📊 TỔNG QUAN KẾT QUẢ

| Giai đoạn | Tổng test | Pass | Fail | Tỷ lệ |
|-----------|-----------|------|------|--------|
| Lần đầu (trước sửa) | 126 | 121 | 5 | 96.0% |
| Sau sửa 5 lỗi | 109 | 106 | 3 | 97.2% |
| Sau sửa 8 lỗi | 128 | 128 | 0 | 100% |
| **Sau i18n messageKey (lần chạy cuối)** | **128** | **128** | **0** | **100%** ✅ |

**Kết quả JSON:** `tests/api/test_results.json` — timestamp **`2026-05-22 17:45:32`**

---

## ✅ TẤT CẢ LỖI ĐÃ SỬA (tích lũy)

### Nhóm 1 — 5 lỗi ban đầu

| # | Test case | Trước | Sau |
|---|-----------|-------|-----|
| 1 | `POST /api/veteran-connections` | 400 | 200 ✅ |
| 2 | `GET /api/veteran-connections?status=pending` | 400 | 200 ✅ |
| 3 | `DELETE /api/historical-periods/{id}` | 500 | 200/409 ✅ |
| 4 | `DELETE /api/regions/{id}` | 500 | 409 ✅ |
| 5 | `PUT /api/veteran-connections/{id}/status` | Skip | 200 ✅ |

### Nhóm 2 — 3 lỗi bổ sung

| # | Test case | Trước | Sau | Nguyên nhân & cách sửa |
|---|-----------|-------|-----|------------------------|
| 6 | Reset password (invalid token) | 200 | **400** ✅ | Validate token qua `IMemoryCache` |
| 7 | Create historical event | 500 | **200** ✅ | Slug unique — `SlugHelper.GenerateUniqueSlugAsync` |
| 8 | Create article | 500 | **200** ✅ | Tương tự #7 |

---

## 🌐 i18n / messageKey (Giai đoạn 2)

Backend trả `messageKey` + `message` (fallback EN) cho lỗi, validation và thành công.

| Thành phần | Mô tả |
|------------|--------|
| Lỗi nghiệp vụ | `error.code`, `error.messageKey`, `traceId` |
| Validation 400 | `validationErrors[]` + `errors.validation_failed` |
| Thành công | `messageKey` (vd. `success.created`, `auth.login_success`) |
| File i18n FE | `i18n/en.json`, `i18n/vn.json` (đổi tên từ `errors.en.json` / `errors.vi.json`) |

**Lưu ý:** 128 test cases kiểm tra HTTP status và `success` — không assert nội dung `messageKey`; regression i18n nên bổ sung test FE hoặc contract test riêng nếu cần.

---

## 🔧 THAY ĐỔI MÃ NGUỒN (tóm tắt)

| File | Mô tả |
|------|--------|
| `Helpers/ApiErrors.cs`, `ApiMessages.cs` | Catalog lỗi & message thành công |
| `Helpers/InvalidModelStateResponseFactory.cs` | Validation 400 → `ApiResponse` |
| `Validators/*` | `WithMessageKey()` — 8 validator |
| `Middleware/ExceptionMiddleware.cs` | Map exception → `ApiErrors` |
| `Helpers/DbExceptionHelper.cs`, `SlugHelper.cs` | FK 409, slug unique |
| `Services/AuthService.cs` | Reset token cache |
| `i18n/en.json`, `i18n/vn.json` | Bản dịch mẫu cho frontend |

---

## 🧪 CHẠY LẠI TEST

```powershell
# Terminal 1 — API (port 5062)
cd CCB_API
dotnet run --urls "http://localhost:5062"

# Nếu admin login fail do mật khẩu seed bị đổi:
$env:RESET_SEED_PASSWORDS = "true"
dotnet run --urls "http://localhost:5062"

# Terminal 2 — Test (từ repo root)
cd tests/api
powershell -ExecutionPolicy Bypass -File .\test_all_apis.ps1
```

---

## 🛠️ THÔNG TIN KỸ THUẬT

### Tài khoản test (Seed)

| Email | Mật khẩu | Role |
|-------|----------|------|
| `admin@ccb.vn` | `123456` | admin |
| `veteran@ccb.vn` | `123456` | veteran |
| `user@ccb.vn` | `123456` | user |

### Cấu hình

- **Base URL test:** `http://localhost:5062`
- **Auth:** JWT Bearer
- **Response thành công:** `{ success, data, message, messageKey, traceId }`
- **Response lỗi:** `{ success, error: { code, messageKey, message }, validationErrors?, traceId }`

### Ví dụ — Lỗi FK (409)

```json
{
  "success": false,
  "error": {
    "code": "FOREIGN_KEY_CONFLICT",
    "messageKey": "errors.foreign_key_conflict",
    "message": "Cannot delete because this item is referenced by other records."
  },
  "traceId": "..."
}
```

### Ví dụ — Validation (400)

```json
{
  "success": false,
  "error": { "code": "VALIDATION_FAILED", "messageKey": "errors.validation_failed" },
  "validationErrors": [
    { "field": "Password", "messageKey": "validation.password_min_length", "message": "Password must be at least 6 characters." }
  ]
}
```

---

## 📌 KHUYẾN NGHỊ

| Ưu tiên | Nội dung |
|---------|----------|
| 🟢 Done | FK delete → 409, Veteran Connections, slug unique, reset-password, messageKey i18n |
| 🟡 Tùy chọn | Gửi email thật khi forgot-password |
| 🟡 Tùy chọn | Contract test assert `messageKey` trên response |
| 🟢 | Test upload media thủ công qua Postman (multipart) |

---

> **Kết luận:** **128/128 PASS (100%)** — timestamp `2026-05-22 17:45:32`. API ổn định; response đã chuẩn hóa `messageKey` cho frontend dùng `i18n/en.json` và `i18n/vn.json`.
