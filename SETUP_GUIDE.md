# 📘 Hướng Dẫn Cài Đặt & Chạy Hệ Thống CCB (Cựu Chiến Binh)

> Hệ thống quản lý cộng đồng cựu chiến binh gồm 2 phân hệ:
> - **Đề tài 1:** Quản lý thông tin, kết nối cộng đồng CCB
> - **Đề tài 2:** Cổng thông tin lịch sử số và truyền thông

---

## 📋 Yêu Cầu Hệ Thống

| Thành phần | Phiên bản yêu cầu | Tải về |
|---|---|---|
| **.NET SDK** | 10.0+ | [dotnet.microsoft.com](https://dotnet.microsoft.com/download) |
| **PostgreSQL** | 15+ | [postgresql.org](https://www.postgresql.org/download/) |
| **Node.js** | 18+ (cho Frontend) | [nodejs.org](https://nodejs.org/) |
| **Git** | Bất kỳ | [git-scm.com](https://git-scm.com/) |

---

## 1️⃣ Cài Đặt Database (PostgreSQL)

### Bước 1.1 — Cài đặt PostgreSQL

- **Windows:** Tải installer từ [postgresql.org](https://www.postgresql.org/download/windows/), chạy setup, ghi nhớ mật khẩu cho user `postgres`
- **macOS:** `brew install postgresql@15`
- **Linux (Ubuntu):** `sudo apt install postgresql postgresql-contrib`

### Bước 1.2 — Tạo User & Database

Mở terminal/cmd, kết nối PostgreSQL:

```bash
# Kết nối với tư cách superuser
psql -U postgres
```

Chạy các lệnh SQL sau:

```sql
-- 1. Tạo user cho hệ thống
CREATE USER veteran_user WITH PASSWORD 'veteran_pass';

-- 2. Tạo database
CREATE DATABASE veteran_system OWNER veteran_user;

-- 3. Cấp quyền
GRANT ALL PRIVILEGES ON DATABASE veteran_system TO veteran_user;

-- 4. Thoát psql
\q
```

> 💡 **Không cần import SQL thủ công!** EF Migration sẽ tự động tạo toàn bộ schema + seed dữ liệu mặc định (xem Bước 2.3).

---

## 2️⃣ Cài Đặt & Chạy Backend (ASP.NET Core API)

### Bước 2.1 — Cấu hình Connection String

Mở file `CCB_API/appsettings.Development.json` và cập nhật thông tin kết nối:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=veteran_system;Username=veteran_user;Password=veteran_pass"
  },
  "Jwt": {
    "Key": "your-super-secret-key-at-least-32-characters-long!!",
    "Issuer": "veteran-system-api",
    "Audience": "veteran-system-web",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  },
  "Cloudinary": {
    "CloudName": "",
    "ApiKey": "",
    "ApiSecret": ""
  }
}
```

> 📌 **Các giá trị cần thay đổi:**
> - `Host` — IP/hostname của PostgreSQL server (mặc định `localhost`)
> - `Port` — Port PostgreSQL (mặc định `5432`)
> - `Database` — Tên database đã tạo ở Bước 1.2
> - `Username` / `Password` — Tài khoản đã tạo ở Bước 1.2
> - `Jwt:Key` — Đổi thành chuỗi bí mật riêng (≥ 32 ký tự)
> - `Cloudinary` — Điền nếu sử dụng Cloudinary để upload media (tùy chọn, nếu để trống sẽ lưu local)

### Bước 2.2 — Restore NuGet Packages

```bash
cd CCB_API
dotnet restore
```

### Bước 2.3 — Tạo Database & Seed Data bằng EF Migration

```bash
# Cài EF CLI tool (chỉ cần chạy 1 lần)
dotnet tool install --global dotnet-ef

# Tạo migration
dotnet ef migrations add InitialCreate

# Áp dụng migration → tạo toàn bộ bảng + seed data tự động
dotnet ef database update
```

> ✅ Sau bước này, database `veteran_system` sẽ có:
> - **22 bảng** đầy đủ theo schema
> - **3 Roles:** admin, veteran, user
> - **5 Permissions:** manage_veterans, create_event, publish_article, manage_users, view_audit_logs
> - **6 RolePermissions:** admin được gán 5 quyền, veteran được gán 1 quyền
> - **3 Tài khoản mặc định** (xem bảng bên dưới)

#### 🔑 Tài khoản có sẵn sau khi seed

| Email | Mật khẩu | Role | Mô tả |
|---|---|---|---|
| `admin@ccb.vn` | `123456` | **admin** | Quản trị viên — toàn quyền hệ thống |
| `veteran@ccb.vn` | `123456` | **veteran** | Cựu chiến binh — quyền tạo sự kiện |
| `user@ccb.vn` | `123456` | **user** | Người dùng thông thường |

> ⚠️ **Lưu ý bảo mật:** Đổi mật khẩu các tài khoản seed ngay sau khi deploy lên môi trường production!

**Nếu gặp lỗi `dotnet ef` not found:**
```bash
# Thêm vào PATH (Windows)
set PATH=%USERPROFILE%\.dotnet\tools;%PATH%

# Hoặc chạy trực tiếp
dotnet tool install --global dotnet-ef --version 10.*
```

### Bước 2.4 — Chạy Backend

```bash
dotnet run
```

**Kết quả mong đợi:**
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5073
info: Microsoft.Hosting.Lifetime[0]
      Application started. Press Ctrl+C to shut down.
```

### Bước 2.5 — Truy cập Swagger UI

Mở trình duyệt và truy cập:

```
http://localhost:5073/swagger
```

> 📌 Port có thể khác (5073, 5135, ...), xem output ở Bước 2.4 để biết port chính xác.

**Swagger UI sẽ hiển thị toàn bộ API endpoints:**

| Nhóm API | Đường dẫn | Mô tả |
|---|---|---|
| Auth | `/api/auth/*` | Đăng ký, đăng nhập, quên mật khẩu |
| Users | `/api/users/*` | Quản lý người dùng (Admin) |
| Veterans | `/api/veterans/*` | CRUD cựu chiến binh |
| Service History | `/api/service-history/*` | Quá trình phục vụ |
| Veteran Connections | `/api/veteran-connections/*` | Kết nối đồng đội |
| Community Events | `/api/community-events/*` | Sự kiện cộng đồng |
| Event Registrations | `/api/event-registrations/*` | Đăng ký sự kiện |
| Military Units | `/api/military-units/*` | Đơn vị quân đội |
| Regions | `/api/regions/*` | Vùng/địa phương |
| Historical Periods | `/api/historical-periods/*` | Thời kỳ lịch sử |
| Historical Events | `/api/historical-events/*` | Sự kiện lịch sử |
| Historical Figures | `/api/historical-figures/*` | Nhân vật lịch sử |
| Articles | `/api/articles/*` | Bài viết |
| Tags | `/api/tags/*` | Thẻ/nhãn |
| Media | `/api/media/*` | Upload file |
| Audit Logs | `/api/audit-logs/*` | Nhật ký hệ thống |
| Dashboard | `/api/dashboard/*` | Thống kê tổng hợp |

---

## 3️⃣ Cài Đặt & Chạy Frontend (React/Vite)

> ⚠️ Thư mục `CCB_WEB` hiện chưa có code frontend. Sau khi tạo project frontend, thực hiện các bước sau:

### Bước 3.1 — Cài đặt dependencies

```bash
cd CCB_WEB
npm install
```

### Bước 3.2 — Cấu hình API URL

Tạo/sửa file `.env` trong thư mục `CCB_WEB`:

```env
VITE_API_URL=http://localhost:5073/api
```

> 📌 Thay port `5073` bằng port thực tế của Backend (xem Bước 2.4).

### Bước 3.3 — Chạy Frontend

```bash
npm run dev
```

**Kết quả mong đợi:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://192.168.x.x:5173/
```

### Bước 3.4 — Truy cập Frontend

Mở trình duyệt:

```
http://localhost:5173
```

---

## 4️⃣ Kiểm Tra Nhanh (Quick Test)

> 💡 Sử dụng tài khoản seed có sẵn, **không cần đăng ký mới**.

### Test 1: Đăng nhập bằng tài khoản Admin

```bash
curl -X POST http://localhost:5073/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\": \"admin@ccb.vn\", \"password\": \"123456\"}"
```

**Response mong đợi:**
```json
{
  "success": true,
  "message": "Đăng nhập thành công.",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "11111111-1111-1111-1111-111111111111",
      "fullName": "Admin Hệ Thống",
      "email": "admin@ccb.vn",
      "roles": ["admin"]
    }
  }
}
```

### Test 2: Đăng nhập tài khoản Veteran

```bash
curl -X POST http://localhost:5073/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\": \"veteran@ccb.vn\", \"password\": \"123456\"}"
```

### Test 3: Đăng nhập tài khoản User thường

```bash
curl -X POST http://localhost:5073/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\": \"user@ccb.vn\", \"password\": \"123456\"}"
```

### Test 4: Gọi API có xác thực (lấy thông tin cá nhân)

```bash
# Thay <TOKEN> bằng accessToken từ Test 1/2/3
curl http://localhost:5073/api/auth/me ^
  -H "Authorization: Bearer <TOKEN>"
```

### Test 5: Gọi API cần quyền Admin (danh sách users)

```bash
# Dùng token của admin@ccb.vn
curl http://localhost:5073/api/users ^
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

---

## 5️⃣ Cấu Trúc Thư Mục Backend

```
CCB_API/
├── Controllers/          # 17 API controllers
│   ├── AuthController.cs
│   ├── UsersController.cs
│   ├── VeteransController.cs
│   ├── ...
├── Data/
│   ├── AppDbContext.cs          # EF Core DbContext
│   └── Configurations/         # 15 entity configurations
├── DTOs/                 # Data Transfer Objects
│   ├── Common/           # ApiResponse, PaginatedResponse
│   ├── Auth/             # Login, Register DTOs
│   ├── Veterans/         # Veteran DTOs
│   ├── ...
├── Helpers/              # JWT, Slug, Pagination, Password
├── Mappings/             # AutoMapper profile
├── Middleware/            # Exception + AuditLog middleware
├── Models/               # 22 entity models
├── Repositories/         # 15 repository pairs (Interface + Impl)
│   └── Interfaces/
├── Services/             # 12 service pairs (Interface + Impl)
│   └── Interfaces/
├── Validators/           # FluentValidation validators
├── Program.cs            # DI, middleware pipeline, config
├── appsettings.json
└── appsettings.Development.json
```

---

## 6️⃣ Xử Lý Lỗi Thường Gặp

### ❌ Lỗi: `Connection refused` khi chạy backend

**Nguyên nhân:** PostgreSQL chưa chạy hoặc sai thông tin kết nối.

**Cách fix:**
```bash
# Kiểm tra PostgreSQL đang chạy
# Windows: Services.msc → tìm "postgresql"
# Linux/Mac:
sudo systemctl status postgresql

# Kiểm tra kết nối thủ công
psql -U veteran_user -d veteran_system -h localhost
```

### ❌ Lỗi: `dotnet ef` command not found

```bash
dotnet tool install --global dotnet-ef
# Restart terminal sau khi cài
```

### ❌ Lỗi: `Migration failed - relation already exists`

**Nguyên nhân:** Đã import `CCB.sql` trước khi chạy migration.

**Cách fix:**
```bash
# Xóa database và tạo lại
psql -U postgres -c "DROP DATABASE veteran_system;"
psql -U postgres -c "CREATE DATABASE veteran_system OWNER veteran_user;"

# Chạy lại migration
dotnet ef database update
```

### ❌ Lỗi: CORS khi frontend gọi API

**Nguyên nhân:** Frontend domain chưa được cho phép.

**Cách fix:** Mở `Program.cs`, thêm URL frontend vào policy:
```csharp
policy.WithOrigins("http://localhost:5173", "http://localhost:3000", "http://your-frontend-url")
```

### ❌ Lỗi: JWT Token invalid

- Kiểm tra `Jwt:Key` trong `appsettings.Development.json` phải ≥ 32 ký tự
- Kiểm tra `Jwt:Issuer` và `Jwt:Audience` khớp giữa backend và frontend

---

## 7️⃣ Biến Môi Trường Quan Trọng

| Biến | Vị trí | Mô tả | Bắt buộc |
|---|---|---|---|
| `ConnectionStrings:DefaultConnection` | appsettings | Connection string PostgreSQL | ✅ |
| `Jwt:Key` | appsettings | Secret key cho JWT (≥32 chars) | ✅ |
| `Jwt:Issuer` | appsettings | JWT Issuer | ✅ |
| `Jwt:Audience` | appsettings | JWT Audience | ✅ |
| `Jwt:AccessTokenExpirationMinutes` | appsettings | Thời gian hết hạn token (phút) | ✅ |
| `Cloudinary:CloudName` | appsettings | Cloudinary cloud name | ❌ |
| `Cloudinary:ApiKey` | appsettings | Cloudinary API key | ❌ |
| `Cloudinary:ApiSecret` | appsettings | Cloudinary API secret | ❌ |
| `VITE_API_URL` | .env (frontend) | URL backend API | ✅ |

> 💡 Nếu không cấu hình Cloudinary, hệ thống sẽ tự động lưu file upload vào thư mục `wwwroot/uploads/`.

---

## 📊 Sơ Đồ Database (22 bảng)

```
users ──┬── user_roles ──── roles ──── role_permissions ──── permissions
        ├── audit_logs
        ├── notifications
        ├── media_files
        └── articles ──┬── article_tags ──── tags
                       ├── historical_events ──┬── historical_event_tags ──── tags
                       │                       ├── historical_figures ──── veterans
                       │                       ├── historical_periods
                       │                       └── regions
                       └── community_events ──── event_registrations ──── veterans
                                                                          │
veterans ──┬── service_history ──┬── military_units (self-ref)
           │                    ├── regions (self-ref)
           │                    └── historical_periods
           └── veteran_connections (self-ref)
```
