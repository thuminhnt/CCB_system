# Ghi chú: chuẩn message theo key/code cho đa ngôn ngữ

## 1. Vấn đề hiện tại

Hiện backend có nhiều chỗ trả thẳng text tiếng Việt (hard-coded), ví dụ lỗi xóa bị ràng buộc khóa ngoại.

Nhược điểm:

- Frontend bị phụ thuộc ngôn ngữ backend.
- Khó hỗ trợ nhiều ngôn ngữ (vi/en/ja...).
- Khó thống nhất UI message giữa các màn hình.
- Dễ bị trùng lặp hoặc sai khác câu chữ giữa các API.

## 2. Mục tiêu

- Backend trả lỗi theo `code` và `messageKey` ổn định.
- Frontend tự dịch dựa trên locale hiện tại.
- Backend vẫn có `message` fallback để tránh vỡ UI khi thiếu key.

## 3. Chuẩn response đề xuất

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "FOREIGN_KEY_CONFLICT",
    "messageKey": "errors.foreign_key_conflict",
    "message": "Cannot delete because this item is referenced by other records.",
    "params": {}
  },
  "traceId": "00-abc-xyz"
}
```

Giải thích:

- `code`: mã kỹ thuật ổn định cho xử lý logic.
- `messageKey`: key i18n để frontend map sang text theo ngôn ngữ.
- `message`: câu fallback mặc định (nên để tiếng Anh hoặc ngôn ngữ chuẩn hệ thống).
- `params`: dữ liệu để nội suy câu dịch, ví dụ tên field, min/max.
- `traceId`: hỗ trợ debug và truy vết log.

## 4. Nguyên tắc thiết kế error code

- Dùng format rõ ràng, viết hoa, có dấu gạch dưới, ví dụ `VALIDATION_FAILED`, `NOT_FOUND`, `FOREIGN_KEY_CONFLICT`.
- `code` phải ổn định theo thời gian, tránh đổi tùy tiện.
- Không dùng text hiển thị làm `code`.
- Một lỗi nghiệp vụ chính nên có một `code` chính.

## 5. Quy ước message key

- Prefix theo nhóm: `errors.*`, `auth.*`, `validation.*`.
- Ví dụ:
  - `errors.foreign_key_conflict`
  - `errors.not_found`
  - `auth.invalid_credentials`
  - `validation.required`

## 6. Trách nhiệm frontend và backend

### Backend

- Trả `code`, `messageKey`, `params`, `message` fallback.
- Map exception nội bộ sang bộ `code/key` thống nhất.
- Không trả text tiếng Việt cứng cho lỗi API thông thường.

### Frontend

- Nhận `messageKey` và tra từ điển i18n (`vi.json`, `en.json`).
- Nếu thiếu key thì fallback sang `message` từ backend.
- Nếu không có `message`, hiển thị thông báo chung theo locale.

## 7. Ví dụ map lỗi PostgreSQL FK

Trường hợp xóa dữ liệu bị ràng buộc khóa ngoại:

- `code`: `FOREIGN_KEY_CONFLICT`
- `messageKey`: `errors.foreign_key_conflict`
- `message` fallback: `Cannot delete because this item is referenced by other records.`

Frontend có thể dịch:

- vi: `Không thể xóa vì dữ liệu đang được sử dụng ở bản ghi khác.`
- en: `Cannot delete because this item is referenced by other records.`

## 8. Migration strategy (không làm vỡ client cũ)

Giai đoạn 1:

- Giữ field `message` như hiện tại để tương thích.
- Bổ sung thêm `code`, `messageKey`, `params`.

Giai đoạn 2:

- Frontend chuyển sang ưu tiên `messageKey`.
- Chỉ dùng `message` làm fallback.

Giai đoạn 3:

- Chuẩn hóa toàn bộ backend theo cùng schema lỗi.
- Dọn các hard-coded message cũ.

## 9. Checklist triển khai nhanh cho CCB_API

- Thêm model lỗi chuẩn vào DTO response chung.
- Cập nhật Exception Middleware để map exception -> `code/key`.
- Cập nhật helper xử lý DB exception (FK, unique, not null...).
- Thêm `traceId` trong response lỗi.
- Cập nhật tài liệu API để frontend biết cách xử lý.
- Kiểm tra lại tất cả controller/service trả lỗi trực tiếp bằng text.

> **Cấu trúc thư mục:** tài liệu hướng dẫn trong `doc/`; mẫu i18n trong `i18n/`; script test API trong `tests/api/`.

## 10. Mẫu key i18n cho frontend

```json
{
  "errors": {
    "foreign_key_conflict": "Không thể xóa vì dữ liệu đang được sử dụng ở bản ghi khác.",
    "not_found": "Không tìm thấy dữ liệu.",
    "unknown": "Có lỗi xảy ra. Vui lòng thử lại sau."
  },
  "auth": {
    "invalid_credentials": "Sai tài khoản hoặc mật khẩu."
  }
}
```

## 11. Nguyên tắc nhớ nhanh

- API cho web app: trả `code` + `messageKey`, không trả text cứng làm nguồn chính.
- UI: dịch ở frontend theo locale.
- `message`: chỉ để fallback và debug thân thiện.

---

## 12. Trạng thái triển khai backend (CCB_API)

### Đã triển khai (Giai đoạn 1)

| Thành phần | File |
|------------|------|
| Model lỗi | `DTOs/Common/ApiErrorDetail.cs` |
| Response mở rộng | `DTOs/Common/ApiResponse.cs` — thêm `error`, `traceId` |
| Mã & key | `Constants/ErrorCodes.cs`, `Constants/ErrorMessageKeys.cs` |
| Catalog lỗi | `Helpers/ApiErrors.cs` |
| DB exception map | `Helpers/DbExceptionHelper.cs` — FK + unique |
| Exception middleware | `Middleware/ExceptionMiddleware.cs` |
| Enrich response | `Filters/ApiResponseEnrichmentFilter.cs` |
| Mẫu i18n FE | `i18n/en.json`, `i18n/vn.json` |

### Response lỗi mẫu (thực tế)

```json
{
  "success": false,
  "data": null,
  "message": "Cannot delete because this item is referenced by other records.",
  "error": {
    "code": "FOREIGN_KEY_CONFLICT",
    "messageKey": "errors.foreign_key_conflict",
    "message": "Cannot delete because this item is referenced by other records.",
    "params": null
  },
  "traceId": "0HN1234567890"
}
```

### Đã chuyển sang `ApiErrors` trực tiếp

- `Services/AuthService.cs`
- `Controllers/VeteranConnectionsController.cs`

### Đã chuẩn hóa toàn bộ `ApiResponse.Fail` (2026-05-22)

- **0** chỗ còn `Fail("hardcoded")` trong Services/Controllers.
- `Fail(string)` đánh dấu `[Obsolete]` — chỉ dùng `Fail(ApiErrors.*)`.

### Giai đoạn 2 — Validation & success (2026-05-22)

| Thành phần | File |
|------------|------|
| Validation keys | `Constants/ValidationMessageKeys.cs`, `Helpers/ValidationMessageFallbacks.cs` |
| FluentValidation | `Helpers/ValidationRuleExtensions.cs` — `WithMessageKey()` trên 8 validator |
| ModelState 400 | `Helpers/InvalidModelStateResponseFactory.cs` — trả `ApiResponse` + `validationErrors[]` |
| Success keys | `Constants/SuccessMessageKeys.cs`, `Helpers/ApiMessages.cs` |
| Response success | `ApiResponse.MessageKey`, `Ok(ApiMessage)` |
| i18n mở rộng | `i18n/en.json`, `i18n/vn.json` — `validation.*`, `success.*`, `auth.*_success` |

**Validation 400 mẫu:**

```json
{
  "success": false,
  "message": "One or more validation errors occurred.",
  "error": { "code": "VALIDATION_FAILED", "messageKey": "errors.validation_failed" },
  "validationErrors": [
    { "field": "Title", "code": "VALIDATION_FAILED", "messageKey": "validation.title_required", "message": "Title is required." }
  ],
  "traceId": "..."
}
```

**Success mẫu:**

```json
{
  "success": true,
  "message": "Created successfully.",
  "messageKey": "success.created",
  "data": { }
}
```

### Phạm vi đã bao phủ

- **0** `Fail("hardcoded")` trong Services/Controllers.
- **0** `WithMessage("tiếng Việt")` trong Validators.
- **0** message tiếng Việt trong `Ok(..., message)` — dùng `ApiMessages.*`.
