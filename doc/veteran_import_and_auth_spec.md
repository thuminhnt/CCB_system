# Spec kỹ thuật — CCCD, đăng nhập/đăng ký, Import Excel CCB

> **Phiên bản:** 1.1 — khớp codebase `CCB_API` + `CCB_WEB` hiện tại (tháng 06/2026).  
> **Không dùng ASP.NET Identity** — giữ custom `User` + `PasswordHelper` (BCrypt) + JWT như `Program.cs`.  
> **Quy chuẩn implement:** `.cursor/rules/CCB-backend.mdc`, `.cursor/rules/CCB-frontend.mdc`, `doc/folder_structure.md`.

---

## 1. Mục tiêu

| # | Tính năng | Mô tả ngắn |
|---|-----------|------------|
| A | **Đăng nhập đa định danh** | User nhập **email hoặc CCCD** + mật khẩu |
| B | **Đăng ký công khai** | Form đăng ký thêm trường **CCCD** (bắt buộc) |
| C | **Import Excel hàng loạt** | Admin (và sau này `local_verifier`) import danh sách CCB từ Excel |
| D | **Đăng nhập lần đầu** | Tài khoản import bắt buộc đổi mật khẩu trước khi dùng hệ thống |
| E | **Xác thực CCB** | Import Excel → **`verified` tự động** (tin cậy nguồn cán bộ); **không** yêu cầu upload giấy tờ |

Phần A–B triển khai **trước** hoặc **cùng migration** với C–D. Phần E (workflow duyệt thủ công) chỉ áp dụng cho luồng **không import** — xem §3.3, §10.

### 1.1 Chính sách xác thực theo nguồn tạo tài khoản

| Nguồn | Role | `verification_status` | Upload giấy tờ | Ghi chú |
|-------|------|----------------------|----------------|--------|
| **Import Excel** (admin) | `veteran` | **`verified`** | **Không cần** | Danh sách từ cán bộ xã/phường — coi như đã xác minh ngoại vi |
| **Admin tạo thủ công** (form Users) | `veteran` | **`verified`** | Không cần | Cùng logic tin cậy với import |
| **Đăng ký công khai** | `user` | `none` | Không áp dụng | Chưa phải CCB; chỉ lưu CCCD định danh |
| **Tự khai báo CCB** (phase 3, tùy chọn) | `veteran` | `pending` → duyệt | Có thể cần | Ngoài scope v1/v2 |

---

## 2. Hiện trạng codebase (baseline)

### 2.1 Auth

- `LoginRequest`: chỉ có `Email` + `Password` → lookup `UserRepository.GetByEmailAsync`.
- `RegisterRequest`: `FullName`, `Email`, `Password`, `ConfirmPassword` — không có CCCD.
- `AuthService.LoginAsync` / `RegisterAsync` — BCrypt, JWT qua `JwtHelper`.
- Frontend: `CCB_WEB/src/features/public/auth/LoginPage.tsx`, `authService.ts`, `authValidation.ts`.

### 2.2 User model

```csharp
// CCB_API/Models/User.cs — hiện tại
public class User {
    public Guid Id { get; set; }
    public string FullName { get; set; }
    public string Email { get; set; }      // required, unique index
    public string PasswordHash { get; set; }
    public bool IsActive { get; set; }
    // ... không có NationalId, Phone, MustChangePassword, VerificationStatus
}
```

### 2.3 Roles (seed)

`admin`, `veteran`, `user` — **chưa có** `local_verifier`.

### 2.4 Users admin

- `UsersController` — `[Authorize(Roles = "admin")]`.
- `UserService.CreateAsync` — email bắt buộc; role `veteran` → tạo `Veteran` profile.
- UI: `features/admin/users/UsersPage.tsx`.

### 2.5 Excel

Chưa có package ClosedXML trong `CCB_API.csproj`.

---

## 3. Thiết kế database (migration)

### 3.1 Bảng `users` — cột mới

| Cột | Kiểu | Ràng buộc | Ghi chú |
|-----|------|-----------|---------|
| `national_id` | `varchar(12)` | **UNIQUE**, NULL được | CCCD/CMND đã chuẩn hóa (chỉ số) |
| `phone` | `varchar(20)` | NULL | SĐT, tùy chọn |
| `must_change_password` | `bool` | NOT NULL, default `false` | `true` cho tài khoản import |
| `verification_status` | `varchar(20)` | NOT NULL, default `'none'` | Xem §3.3 |

**Email:** đổi thành **nullable** (`varchar(200)`). Unique index chỉ áp dụng khi `email IS NOT NULL` (partial unique index PostgreSQL).

> **Lý do:** CCB import từ Excel thường không có email; đăng ký công khai vẫn bắt buộc email ở tầng validator, không bắt buộc ở DB cho mọi user.

### 3.2 Bảng mới — audit import (khuyến nghị)

```sql
veteran_import_batches (
  id              uuid PK DEFAULT gen_random_uuid(),
  imported_by     uuid FK → users.id NOT NULL,
  file_name       varchar(255) NOT NULL,
  total_rows      int NOT NULL,
  success_count   int NOT NULL,
  failed_count    int NOT NULL,
  skipped_count   int NOT NULL,
  created_at      timestamptz NOT NULL
)
```

Không lưu password plaintext trong DB. File Excel kết quả chỉ trả qua HTTP response (hoặc cache tạm in-memory/TTL — xem §8).

### 3.3 Enum `verification_status`

| Giá trị | Ý nghĩa |
|---------|---------|
| `none` | User thường / chưa liên quan xác thực CCB |
| `pending` | Chờ duyệt — **chỉ** luồng tự khai báo CCB (phase 3); **không** dùng cho import Excel |
| `verified` | Đã xác thực CCB — **gán tự động khi import Excel hoặc admin tạo veteran** |
| `rejected` | Từ chối — luồng tự khai báo (phase 3) |

**Import Excel (v1/v2):** luôn set `verification_status = verified`. Veteran import **không** thấy banner chờ duyệt, **không** bắt upload giấy tờ, **không** bị chặn tính năng vì verification.

**Sau đăng nhập lần đầu:** import vẫn phải **`MustChangePassword = true`** → đổi mật khẩu; verification đã `verified` nên được cập nhật hồ sơ / quá trình phục vụ ngay sau đó.

### 3.4 Role `local_verifier` (phase 2)

Seed thêm role `local_verifier` — mô tả: *Cán bộ Hội CCB địa phương*.  
Phase 1 import: chỉ `admin`. Phase 2: mở `[Authorize(Roles = "admin,local_verifier")]` + filter theo `region_id` gắn user (bảng phụ — ngoài scope v1).

### 3.5 Entity C# (cập nhật)

```csharp
// CCB_API/Models/User.cs — bổ sung
public string? NationalId { get; set; }
public string? Phone { get; set; }
public bool MustChangePassword { get; set; }
public string VerificationStatus { get; set; } = "none";
public string? Email { get; set; }  // đổi từ required → nullable
```

```csharp
// CCB_API/Models/VeteranImportBatch.cs — mới
public class VeteranImportBatch { ... }
```

Configuration: `UserConfiguration` — index unique `NationalId`, partial unique `Email`.

---

## 4. Quy tắc CCCD (dùng chung backend + frontend)

### 4.1 Helper `NationalIdHelper`

File: `CCB_API/Helpers/NationalIdHelper.cs`

| Hàm | Mô tả |
|-----|--------|
| `Normalize(string input)` | Trim, bỏ space/dấu chấm/gạch; chỉ giữ chữ số |
| `IsValidFormat(string normalized)` | 9 chữ số (CMND cũ) **hoặc** 12 chữ số (CCCD mới) |
| `LooksLikeEmail(string input)` | Có `@` và pass `EmailValidationHelper` |

### 4.2 Validation

- Đăng ký công khai: **CCCD bắt buộc**, format hợp lệ, **unique** trong hệ thống.
- Import Excel: CCCD bắt buộc từng dòng; trùng → skip + ghi lỗi `DUPLICATE_NATIONAL_ID`.
- Admin tạo user thủ công (tùy chọn phase 2): CCCD optional trừ role `veteran`.

Message keys (bổ sung `ValidationMessageKeys` + `CCB_API/i18n` + `CCB_WEB/src/i18n`):

| Key | Fallback EN |
|-----|-------------|
| `validation.national_id_required` | National ID is required. |
| `validation.national_id_invalid` | National ID must be 9 or 12 digits. |
| `validation.national_id_already_used` | This national ID is already registered. |

Error codes (`ApiErrors` / `ErrorCodes`):

| Code | messageKey |
|------|------------|
| `NATIONAL_ID_ALREADY_USED` | `auth.national_id_already_used` |
| `MUST_CHANGE_PASSWORD` | `auth.must_change_password` |
| `DUPLICATE_NATIONAL_ID` | `users.import.duplicate_national_id` (per-row import) |

---

## 5. Phần A — Đăng nhập (email hoặc CCCD)

### 5.1 Thay đổi contract API (breaking — có migration path)

**Option khuyến nghị:** đổi field request, giữ route không đổi.

#### `LoginRequest` (DTO)

```csharp
public class LoginRequest
{
    /// <summary>Email hoặc CCCD (9/12 số).</summary>
    public string Account { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}
```

> **Breaking:** field `Email` → `Account`. Frontend cập nhật đồng bộ (`authService.ts`, types). Không hỗ trợ alias cũ lâu dài.

#### `AuthService.LoginAsync` — logic

```
1. account = trim(request.Account)
2. user = null
3. if NationalIdHelper.LooksLikeEmail(account)
       user = await GetByEmailAsync(account)
   else
       normalized = NationalIdHelper.Normalize(account)
       if !IsValidFormat(normalized) → Fail INVALID_CREDENTIALS (không lộ format)
       user = await GetByNationalIdAsync(normalized)
4. if user == null || !VerifyPassword → INVALID_CREDENTIALS
5. if !user.IsActive → ACCOUNT_LOCKED
6. if user.MustChangePassword → trả LoginResponse kèm flag (xem §5.2)
7. IssueTokens → Ok
```

#### Repository

```csharp
// IUserRepository / UserRepository
Task<User?> GetByNationalIdAsync(string nationalId);
```

Search users (admin list): mở rộng `SearchAsync` — tìm thêm `NationalId`, `Phone`.

### 5.2 Response khi bắt buộc đổi mật khẩu

Bổ sung vào `LoginResponse`:

```csharp
public bool MustChangePassword { get; set; }
```

Luồng:

1. Login thành công + `MustChangePassword == true` → vẫn cấp JWT (để gọi API đổi mật khẩu).
2. Frontend: `resolvePostLoginPath` kiểm tra flag → redirect `/change-password` (route mới, `RequireAuth`).
3. Middleware/guard frontend: mọi route trừ `/change-password` và `/logout` bị chặn cho đến khi đổi xong.
4. Sau đổi mật khẩu thành công → set `MustChangePassword = false` → redirect home theo role.

### 5.3 Endpoint đổi mật khẩu (bắt buộc)

```
POST /api/auth/change-password
Authorization: Bearer
Body: { currentPassword, newPassword, confirmPassword }
```

- Validator: giống rule password hiện có (`PasswordValidationRules`).
- Không yêu cầu `currentPassword` nếu `MustChangePassword == true` (first login) — chỉ `newPassword` + `confirmPassword`.
- Success → `MustChangePassword = false`, messageKey `auth.password_changed`.

### 5.4 Frontend

| File | Thay đổi |
|------|----------|
| `LoginPage.tsx` | Label: `auth.account_label` ("Email hoặc CCCD"); bỏ validate email-only trên field login |
| `authValidation.ts` | `isValidLoginAccount(value)`: email hợp lệ HOẶC CCCD 9/12 số |
| `authService.ts` | `login({ account, password })` |
| `ChangePasswordPage.tsx` | **Mới** — `features/public/auth/` |
| `authRouting.ts` | Redirect khi `mustChangePassword` |
| `App.tsx` | Route `/change-password` |
| `vi.json` / `en.json` | Keys `auth.account_label`, `auth.change_password_*` |

---

## 6. Phần B — Đăng ký công khai (thêm CCCD)

### 6.1 `RegisterRequest`

```csharp
public class RegisterRequest
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string NationalId { get; set; } = string.Empty;  // NEW — required
    public string Password { get; set; } = string.Empty;
    public string ConfirmPassword { get; set; } = string.Empty;
}
```

### 6.2 `RegisterRequestValidator`

- `NationalId`: NotEmpty → `national_id_required`; Must normalize + valid format → `national_id_invalid`.
- Custom async rule (service layer): unique → `NATIONAL_ID_ALREADY_USED`.

### 6.3 `AuthService.RegisterAsync`

```
1. Check email unique (giữ nguyên)
2. normalizedId = Normalize(request.NationalId)
3. Check national_id unique
4. Create User:
     NationalId = normalizedId
     Email = request.Email.Trim()
     VerificationStatus = "none"   // self-register user role, chưa phải CCB verified
     MustChangePassword = false
5. Role default "user" (giữ nguyên)
6. IssueTokens
```

### 6.4 Frontend đăng ký

- Thêm input CCCD trong `LoginPage` (mode register).
- Validate client: 9 hoặc 12 số.
- Map field `nationalId` trong `registerUser()` body.

### 6.5 `UserDto` (public)

Bổ sung (nullable cho user cũ):

```csharp
public string? NationalId { get; set; }
public string? Phone { get; set; }
public bool MustChangePassword { get; set; }
public string VerificationStatus { get; set; }
```

Cập nhật `LoginResponse.User` / `GetMe` mapping.

---

## 7. Phần C — Import Excel hàng loạt CCB

### 7.1 Quyền truy cập

| Phase | Role |
|-------|------|
| v1 | `admin` |
| v2 | `admin`, `local_verifier` |

Endpoint đặt trên `UsersController` hoặc controller riêng `VeteranImportController` — khuyến nghị **`UsersController`** để gần quản lý user:

```
POST /api/users/import-veterans
Content-Type: multipart/form-data
Authorization: Bearer (admin)
```

### 7.2 Mẫu Excel (sheet 1, hàng 1 = header)

| Cột | Header bắt buộc (VN) | Bắt buộc | Ghi chú |
|-----|----------------------|----------|---------|
| A | Họ tên | Có | Map `User.FullName`, `Veteran.FullName` |
| B | CCCD | Có | Unique; normalize |
| C | Số điện thoại | Không | `User.Phone` |
| D | Đơn vị công tác | Không | Text → lookup `MilitaryUnit.Name` (§7.5) |
| E | Địa phương | Không | Text → lookup `Region.Name` type `province` (§7.5) |

Cung cấp file mẫu tải về: `GET /api/users/import-veterans/template` → `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.

### 7.3 Package

```xml
<PackageReference Include="ClosedXML" Version="0.104.*" />
```

Helpers:

| File | Trách nhiệm |
|------|-------------|
| `Helpers/VeteranImportPasswordGenerator.cs` | Sinh `CCB@` + 6 ký tự `[A-Z0-9]` (crypto random) |
| `Services/VeteranExcelImportService.cs` | Parse, validate, orchestrate |
| `Services/VeteranExcelExportService.cs` | Ghi file kết quả |

### 7.4 Xử lý từng dòng

```
FOR each data row:
  TRY (transaction per row — SaveChangesAsync trong scope riêng)
    1. Validate họ tên, CCCD format
    2. IF national_id exists → status=Skipped, error=DUPLICATE_NATIONAL_ID
    3. plainPassword = VeteranImportPasswordGenerator.Generate()
    4. INSERT User:
         FullName, NationalId, Phone
         Email = null
         PasswordHash = Hash(plainPassword)
         IsActive = true
         MustChangePassword = true
         VerificationStatus = "verified"   // auto-verify: nguồn Excel từ cán bộ
    5. INSERT UserRole → veteran
    6. INSERT Veteran (Status = "active")
    7. IF unit/region resolved → INSERT ServiceHistory (StartYear = năm hiện tại, EndYear null)
    8. status=Success; ghi plainPassword vào result DTO (memory only)
  CATCH
    status=Failed; error code + messageKey
  END
END

INSERT VeteranImportBatch summary
AuditLog: action=IMPORT, entityType=veteran-import, newData=summary JSON (NO passwords)
RETURN ApiResponse<VeteranImportResultDto> + file Excel
```

**Không** dùng một transaction cho cả file — tránh rollback hàng loạt.

### 7.5 Map Đơn vị / Địa phương (text → FK)

Policy v1 — **lookup only, không auto-create**:

1. Trim, so khớp **exact** (case-insensitive) `MilitaryUnit.Name` / `Region.Name`.
2. Không tìm thấy → vẫn tạo user + veteran; **bỏ qua** `ServiceHistory`; ghi warning `UNIT_NOT_FOUND` / `REGION_NOT_FOUND` trên dòng kết quả (status vẫn Success nếu user tạo OK).

Phase 2: fuzzy match / alias table nếu cần.

### 7.6 DTO

```csharp
// DTOs/Users/VeteranImportResultDto.cs
public class VeteranImportResultDto
{
    public Guid BatchId { get; set; }
    public int TotalRows { get; set; }
    public int SuccessCount { get; set; }
    public int FailedCount { get; set; }
    public int SkippedCount { get; set; }
    public List<VeteranImportRowResultDto> Rows { get; set; } = [];
}

public class VeteranImportRowResultDto
{
    public int RowNumber { get; set; }
    public string FullName { get; set; } = "";
    public string? NationalId { get; set; }
    public string? Username { get; set; }      // = NationalId (hiển thị cho cán bộ)
    public string? GeneratedPassword { get; set; } // CHỈ trong response JSON + Excel; không audit
    public string Status { get; set; } = "";   // Success | Failed | Skipped
    public string? ErrorCode { get; set; }
    public string? MessageKey { get; set; }
}
```

Response HTTP:

- **JSON:** `ApiResponse<VeteranImportResultDto>` (có thể omit `GeneratedPassword` trong JSON public nếu muốn bảo mật hơn — chỉ có trong file Excel; **spec v1: có trong cả JSON để UI preview table**).
- **Excel:** header download riêng `POST .../import-veterans?download=result` hoặc trả `Content-Disposition` attachment cùng request — khuyến nghị **một request trả multipart/mixed hoặc client gọi thêm `GET /api/users/import-veterans/{batchId}/result-file`**.

### 7.7 File Excel kết quả (cột)

| Cột | Nội dung |
|-----|----------|
| Họ tên | |
| CCCD | |
| Tài khoản | = CCCD |
| Mật khẩu | Plaintext (chỉ lần import) |
| Trạng thái | Success / Failed / Skipped |
| Lý do | messageKey fallback EN hoặc mã lỗi |

### 7.8 Service / Repository (Clean layered — theo repo hiện tại)

```
CCB_API/
├── DTOs/Users/
│   ├── VeteranImportResultDto.cs
│   └── VeteranImportRowResultDto.cs
├── Validators/Users/
│   └── VeteranImportFileValidator.cs     // extension .xlsx, max size
├── Helpers/
│   ├── NationalIdHelper.cs
│   └── VeteranImportPasswordGenerator.cs
├── Repositories/Interfaces/
│   └── IVeteranImportBatchRepository.cs  // optional thin repo
├── Services/Interfaces/
│   └── IVeteranImportService.cs
├── Services/
│   ├── VeteranImportService.cs           // orchestration
│   └── VeteranExcelService.cs            // ClosedXML read/write
└── Controllers/
    └── UsersController.cs                // + import endpoints
```

`VeteranImportService` inject: `AppDbContext`, `IUserRepository`, `ILogger`, `IAuditLogService`, `VeteranExcelService`.

### 7.9 Audit & logging

- `ILogger`: log batch id, counts — **không log password**.
- `AuditLogMiddleware`: thêm `veteran-import` vào `SensitiveEntityTypes` (không persist body file).
- `AuditLogService.LogAsync` thủ công sau import: `{ batchId, success, failed, skipped, fileName }`.

### 7.4 Lỗi validation file (HTTP 400)

| Code | Khi nào |
|------|---------|
| `VALIDATION_FAILED` | File null, không phải .xlsx, quá lớn (>5MB v1) |
| `IMPORT_EMPTY_FILE` | Không có dòng dữ liệu |
| `IMPORT_INVALID_HEADER` | Thiếu/sai header cột |

---

## 8. Bảo mật

| Rủi ro | Giải pháp |
|--------|------------|
| Password plaintext trong Excel | Chỉ Admin; cảnh báo UI; khuyên đổi mật khẩu ngay lần đầu login |
| Password trong audit | Exclude middleware; không ghi DB |
| Brute force login CCCD | Giữ chung message `INVALID_CREDENTIALS`; rate limit (phase 2) |
| JWT khi MustChangePassword | Chỉ cho phép `change-password`, `me`, `logout` — `[Authorize]` + filter action (phase 1: frontend guard; phase 2: policy server-side) |

---

## 9. Frontend — Import UI

Vị trí: `UsersPage.tsx` — nút **Import Excel** cạnh **Thêm người dùng** (tab Tài khoản).

| File mới / sửa | Mô tả |
|---------------|--------|
| `features/admin/users/VeteranImportDialog.tsx` | Upload, spinner, bảng kết quả, nút tải Excel |
| `features/admin/users/usersService.ts` | `importVeterans(file)`, `downloadImportTemplate()` |
| `features/admin/users/user.types.ts` | Types khớp DTO |
| i18n `users.import.*` | Toàn bộ label |

UX:

1. Dialog → chọn file → upload.
2. Toast success với tóm tắt `{success}/{total}`.
3. Table preview các dòng Failed/Skipped.
4. Nút tải file kết quả.

---

## 10. Xác thực CCB & upload giấy tờ

### 10.1 Import Excel — không cần xét duyệt

- Tài khoản tạo từ import: **`verification_status = verified`** ngay khi insert.
- **Không** hiển thị UI upload giấy tờ xác thực trên profile.
- **Không** có bước admin duyệt sau import.
- Luồng veteran import sau khi đăng nhập:
  1. Đổi mật khẩu (bắt buộc, `MustChangePassword`).
  2. Cập nhật hồ sơ / quá trình phục vụ — **không** chờ verification.

### 10.2 Admin tạo veteran thủ công (form Users)

- Cùng chính sách import: role `veteran` → `verification_status = verified`.
- Cập nhật `UserService.CreateAsync` khi triển khai migration.

### 10.3 Luồng tự khai báo CCB (phase 3 — tùy chọn, ngoài import)

Chỉ khi user **tự đăng ký** rồi **xin gắn role veteran** (chưa có trong v1/v2):

```
POST /api/media/upload?entityType=veteran_verification&entityId={veteranId}
PUT /api/veterans/{id}/verification  { status: verified | rejected }
```

Profile: banner + upload khi `pending` / `rejected`. **Không** áp dụng cho account tạo qua import.

---

## 11. Sequence diagrams

### 11.1 Đăng nhập (email hoặc CCCD)

```mermaid
sequenceDiagram
    actor U as User
    participant FE as LoginPage
    participant API as AuthController
    participant Svc as AuthService
    participant Repo as UserRepository

    U->>FE: Nhập account + password
    FE->>FE: isValidLoginAccount(account)
    FE->>API: POST /api/auth/login { account, password }
    API->>Svc: LoginAsync
    alt account là email
        Svc->>Repo: GetByEmailAsync
    else account là CCCD
        Svc->>Svc: Normalize + validate format
        Svc->>Repo: GetByNationalIdAsync
    end
    alt sai credential / locked
        Svc-->>API: Fail INVALID_CREDENTIALS / ACCOUNT_LOCKED
    else OK
        Svc->>Svc: IssueTokens
        Svc-->>API: LoginResponse + mustChangePassword
        API-->>FE: 200 ApiResponse
        alt mustChangePassword
            FE->>FE: navigate /change-password
        else
            FE->>FE: resolvePostLoginPath
        end
    end
```

### 11.2 Import Excel

```mermaid
sequenceDiagram
    actor A as Admin
    participant UI as VeteranImportDialog
    participant API as UsersController
    participant Svc as VeteranImportService
    participant XL as VeteranExcelService
    participant DB as PostgreSQL

    A->>UI: Chọn file .xlsx
    UI->>API: POST /api/users/import-veterans
    API->>Svc: ImportAsync(stream, adminId)
    Svc->>XL: ParseRows
    loop Mỗi dòng
        Svc->>Svc: Validate + check duplicate CCCD
        alt duplicate
            Svc->>Svc: Row Skipped
        else create
            Svc->>DB: Save User + Role + Veteran (+ ServiceHistory)
            Svc->>Svc: Row Success + generated password
        end
    end
    Svc->>DB: Save VeteranImportBatch
    Svc->>XL: BuildResultWorkbook
    Svc-->>API: VeteranImportResultDto
    API-->>UI: JSON + optional file URL
    UI-->>A: Preview + download Excel
```

---

## 12. Checklist triển khai (thứ tự)

### Phase 1 — Nền tảng CCCD + Auth

- [ ] Migration: `national_id`, `phone`, `must_change_password`, `verification_status`, email nullable
- [ ] `NationalIdHelper` + validators + i18n keys
- [ ] `UserRepository.GetByNationalIdAsync`; search mở rộng
- [ ] `LoginRequest.Account` + `AuthService.LoginAsync`
- [ ] `RegisterRequest.NationalId` + validator + service
- [ ] `UserDto` / AutoMapper cập nhật
- [ ] `POST /api/auth/change-password`
- [ ] Frontend: login account field, register CCCD, ChangePasswordPage, routing guard
- [ ] Tests API: login email, login CCCD, register duplicate CCCD, must-change-password flow

### Phase 2 — Import Excel

- [ ] ClosedXML + `VeteranExcelService`
- [ ] `VeteranImportBatch` entity + migration
- [ ] `VeteranImportService` + endpoints template/import/result
- [ ] `UsersPage` Import dialog + service/types/i18n
- [ ] Audit + sensitive middleware exclude
- [ ] Tests: happy path, duplicate skip, invalid row, unit not found warning

### Phase 3 — Mở rộng (tùy chọn)

- [ ] Role `local_verifier` + phân quyền theo region
- [ ] Luồng **tự khai báo CCB** (pending + upload giấy + admin duyệt) — **không** áp dụng import
- [ ] Server-side policy chặn API khi `MustChangePassword`
- [ ] Rate limiting login

---

## 13. Mapping với yêu cầu ban đầu

| Yêu cầu gốc | Spec này |
|-------------|----------|
| ASP.NET Identity | **Không** — giữ BCrypt + custom User |
| Username = CCCD | **NationalId** = định danh đăng nhập; không thêm cột Username riêng |
| Email không bắt buộc (import) | Email nullable; import để `null` |
| LocalVerifier import | Phase 3 |
| Transaction cả batch | **Per-row** save |
| VerificationStatus sau import | **`verified` tự động** — không pending, không upload giấy |
| MustChangePassword | Có — + endpoint + UI |
| Clean Architecture 4 layer | **Layered hiện tại** Controller/Service/Repository/DTO |

---

## 14. File tham chiếu codebase

| Thành phần | Path |
|------------|------|
| Auth service | `CCB_API/Services/AuthService.cs` |
| User service | `CCB_API/Services/UserService.cs` |
| Login DTO | `CCB_API/DTOs/Auth/LoginRequest.cs` |
| User entity | `CCB_API/Models/User.cs` |
| Admin users UI | `CCB_WEB/src/features/admin/users/UsersPage.tsx` |
| Login UI | `CCB_WEB/src/features/public/auth/LoginPage.tsx` |
| Backend rules | `.cursor/rules/CCB-backend.mdc` |
| Frontend rules | `.cursor/rules/CCB-frontend.mdc` |
