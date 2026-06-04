# Backend Code Rules — CCB_API

Bộ rule bắt buộc cho backend: response chuẩn, `code` + `messageKey`, validation, exception mapping.

## 0. Đọc file nào trước (bắt buộc cho AI)

User thường đính kèm rule này cùng `CCB_WEB/doc/RULES_FRONTEND.md`. **Vẫn phải đọc thêm:**

| Thứ tự | File | Nội dung |
|--------|------|----------|
| **1** | [`CCB_system/folder_structure.md`](../../folder_structure.md) | Cây `CCB_API/` và `CCB_WEB/src/` — **đặt Controller/Service/DTO ở đâu**, feature frontend tương ứng |
| **2** | File này (`RULES_BACKEND.md`) | ApiResponse, lỗi, validator, checklist review |
| 3 | `CCB_WEB/doc/RULES_FRONTEND.md` | Khi sửa contract → cập nhật `*.types.ts` + service trong `features/admin/<feature>/` |

### Cấu trúc `CCB_API/` — tóm tắt

| Folder | Đặt gì | Không đặt |
|--------|--------|-----------|
| `Controllers/` | `*Controller.cs` — HTTP, authorize, trả `ApiResponse` | Logic DB dài |
| `Services/` + `Interfaces/` | Nghiệp vụ | |
| `Repositories/` + `Interfaces/` | EF query | |
| `Models/` | Entity EF | DTO public |
| `DTOs/` | Request/response API | |
| `Validators/<Feature>/` | FluentValidation + message key | Text VI cứng |
| `Constants/` | `ApiErrors`, mã lỗi | |
| `Mappings/` | Entity ↔ DTO | |
| `Data/` | DbContext | |
| `i18n/` | JSON backend (nếu dùng) | |

**Luồng thêm API mới:** DTO → Validator → Repository → Service → Controller → key i18n (API + WEB) → feature `CCB_WEB/src/features/admin/<feature>/` (xem `folder_structure.md`).

Chi tiết từng folder và checklist AI: **`CCB_system/folder_structure.md`** § CCB_API.

## 1. Mục tiêu cốt lõi

- Backend **phải** trả lỗi theo `code` và `messageKey`.
- Backend **không nên** trả text hiển thị làm nguồn chính cho UI.
- Frontend là nơi dịch theo locale.
- `message` chỉ là fallback, không phải contract chính.

## 2. Rule bắt buộc cho response

### 2.1 Success response

- Dùng `ApiResponse` hoặc schema chuẩn của dự án.
- Nếu có message hiển thị, ưu tiên dùng `messageKey` đi kèm `message` fallback.
- Không hard-code câu tiếng Việt trong `Ok(...)`.

### 2.2 Error response

- Mỗi lỗi phải có `code` ổn định.
- Mỗi lỗi phải có `messageKey` ổn định.
- Có thể có `params` để nội suy câu dịch.
- Có `traceId` để debug.

### 2.3 Format chuẩn

```json
{
  "success": false,
  "data": null,
  "message": "Cannot delete because this item is referenced by other records.",
  "error": {
    "code": "FOREIGN_KEY_CONFLICT",
    "messageKey": "errors.foreign_key_conflict",
    "message": "Cannot delete because this item is referenced by other records.",
    "params": {}
  },
  "traceId": "..."
}
```

## 3. Rule về message

- Không dùng text tiếng Việt hard-coded trong service/controller/validator để làm thông điệp chính.
- Nếu bắt buộc trả message trực tiếp, message đó chỉ là fallback.
- Ưu tiên đặt text mặc định bằng tiếng Anh để làm chuẩn hệ thống.
- Frontend sẽ dịch `messageKey` sang ngôn ngữ hiện tại.

## 4. Rule về error code

- `code` phải là hằng số rõ ràng, viết hoa, có gạch dưới.
- Ví dụ hợp lệ:
  - `FOREIGN_KEY_CONFLICT`
  - `VALIDATION_FAILED`
  - `NOT_FOUND`
  - `UNAUTHORIZED`
- Không dùng câu mô tả dài làm `code`.
- Không đổi `code` tùy tiện sau khi đã public API.

## 5. Rule về message key

- `messageKey` phải theo namespace rõ ràng.
- Quy ước gợi ý:
  - `errors.*`
  - `validation.*`
  - `auth.*`
  - `success.*`
- Ví dụ:
  - `errors.foreign_key_conflict`
  - `validation.title_required`
  - `auth.invalid_credentials`
  - `success.created`

## 6. Rule cho exception mapping

### 6.1 Database exception

- PostgreSQL foreign key violation phải map sang `FOREIGN_KEY_CONFLICT`.
- Unique constraint violation phải map sang `UNIQUE_CONFLICT` hoặc key tương đương.
- Không để raw exception message của Npgsql/PG đi thẳng ra client.

### 6.2 Application exception

- Exception nghiệp vụ phải map qua helper/catalog lỗi chung.
- Không throw exception rồi trả thẳng `ex.Message` cho client.
- Nếu exception chưa map được, trả lỗi tổng quát `UNKNOWN_ERROR`.

## 7. Rule cho validation

- FluentValidation **không** dùng message tiếng Việt cứng.
- Validator phải dùng key tương ứng, ví dụ `validation.title_required`.
- ModelState 400 phải trả về response chuẩn của dự án, không trả format mặc định của framework.

## 8. Rule cho service/controller

- Service không tự hard-code message hiển thị nếu đã có catalog lỗi.
- Controller chỉ gọi service và trả response chuẩn.
- Khi dùng helper như `ApiErrors`, phải ưu tiên catalog lỗi thay vì string literal.
- Không tạo thêm `Fail("...")` mới nếu đã có `Fail(ApiErrors.*)`.

## 9. Rule cho frontend contract

Backend cần giữ contract ổn định để frontend có thể:

- đọc `error.code`
- đọc `error.messageKey`
- fallback sang `error.message`
- dịch theo `locale`

Vì vậy, kể cả khi đổi câu chữ hiển thị, `code` và `messageKey` vẫn nên giữ nguyên nếu bản chất lỗi không đổi.

## 10. Rule triển khai khi thêm API mới

Khi tạo mới controller/service/validator, phải kiểm tra:

- Có dùng `ApiResponse` chuẩn không.
- Có tránh hard-coded text không.
- Có map exception sang `code/messageKey` không.
- Có response lỗi theo schema chung không.
- Có key i18n tương ứng ở frontend không.

## 11. Checklist review code

- [ ] Không có `Fail("text tiếng Việt")` mới.
- [ ] Không có `WithMessage("text tiếng Việt")` mới.
- [ ] Không trả `ex.Message` trực tiếp cho client.
- [ ] Có `code` cho mọi lỗi public.
- [ ] Có `messageKey` cho mọi lỗi public.
- [ ] Có `message` fallback.
- [ ] Có `traceId` trong error response.
- [ ] Frontend có key tương ứng.

## 12. Ưu tiên khi conflict

Nếu có xung đột giữa dễ làm và đúng chuẩn, ưu tiên theo thứ tự:

1. Contract response ổn định.
2. Có `code` + `messageKey`.
3. Không hard-code text hiển thị.
4. Có fallback để không vỡ UI.
5. Tối ưu refactor sau.

## 13. File liên quan

- **[folder_structure.md](../../folder_structure.md)** — cấu trúc repo + checklist sinh file (đọc trước)
- [error_message_key_guide.md](error_message_key_guide.md)
- [multilang_theme_guide.md](multilang_theme_guide.md)
- [prompt_backend.md](prompt_backend.md)
- `CCB_WEB/doc/RULES_FRONTEND.md` — phía UI sau khi đổi API
