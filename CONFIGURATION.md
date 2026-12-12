# [CCB System](https://ccb-system.vercel.app) — Hướng dẫn chạy trên máy cá nhân

Cài .NET SDK 10, PostgreSQL và Node.js 22.12+ có npm. Mở terminal ở thư mục gốc của repo. Xem [giới thiệu dự án](README.md).

---

## Bước 1 — Tạo Database trong PostgreSQL

### Cách 1: Dùng pgAdmin (giao diện)

1. Mở **pgAdmin 4** từ Start Menu
2. Mở **Servers → PostgreSQL → chuột phải vào "Databases" → Create → Database...**
3. **Database:** `ccb_system` → bấm **Save**

### Cách 2: Dùng SQL Shell (psql)

```
Server [localhost]: ← Enter
Database [postgres]: ← Enter
Port [5432]: ← Enter (hoặc 5433 nếu cài nhiều bản PG)
Username [postgres]: ← Enter
Password: ← nhập mật khẩu postgres
```

```sql
CREATE DATABASE ccb_system;
\q
```

## Bước 2 — Cấu hình kết nối

1. Copy mẫu cấu hình + secret local (các file này **không** commit lên Git):

```bash
cd CCB_API
copy appsettings.Development.json.example appsettings.Development.json
copy appsettings.Development.local.json.example appsettings.Development.local.json
```

(Linux/macOS: dùng `cp` thay `copy`.)

2. Sửa **secret thật** trong `appsettings.Development.local.json` (password Postgres, JWT, Groq, SMTP, Google ClientId…).

`Program.cs` load `*.local.json` khi chạy. File `appsettings.Development.json` và `.env` đã nằm trong `.gitignore`.

Xem thêm: [`doc/DEPLOY.md`](doc/DEPLOY.md) mục bảo mật + deploy Vercel/Azure/Supabase.

---

### Đăng nhập Google và trợ lý Groq

Trong `CCB_API/appsettings.Development.local.json`, đặt các giá trị theo bảng sau. Dùng khóa riêng cho môi trường phát triển.

| Trường | Giá trị |
| --- | --- |
| `Authentication:Google:ClientId` | OAuth Client ID loại Web application, với origin `http://localhost:5173` |
| `Assistant:BaseUrl` | `https://api.groq.com/openai/v1` |
| `Assistant:Model` | `openai/gpt-oss-20b` |
| `Assistant:ApiKey` | Khóa Groq, chỉ lưu ở backend |

API cung cấp Client ID công khai qua `GET /api/auth/google/client-id`. Khi thiếu khóa AI, trợ lý dùng hướng dẫn theo chủ đề và kết quả tra cứu. Trên Railway, dùng dấu `__` thay cho `:` trong tên biến. Đăng ký origin `https://ccb-system.vercel.app` trong Google Cloud khi chạy bản demo.

---

## Bước 3 — Chạy Migration (tạo bảng + seed data)

Mở Terminal, cd vào project:

```bash
cd CCB_API
```

### 3.1. Cài EF tool (1 lần duy nhất)

```bash
dotnet tool install --global dotnet-ef --version 10.0.0
```

> ⚠️ **Phải dùng version 10.0.0** để khớp với packages trong project. Nếu đã cài version khác:
> ```bash
> dotnet tool uninstall --global dotnet-ef
> dotnet tool install --global dotnet-ef --version 10.0.0
> ```

### 3.2. Restore packages

```bash
dotnet restore
```

### 3.3. Áp dụng migration đã có trong repo

Chạy trong thư mục `CCB_API` với database local đã tạo ở bước 1.

```bash
dotnet ef database update
```

**Thành công khi thấy:**

```
Applying migration '..._InitialCreate'.
Done.
```

> ✅ Database có **3 tài khoản** có sẵn:

| Email | Mật khẩu | Role |
|---|---|---|
| `admin@ccb.vn` | `123456` | **admin** |
| `veteran@ccb.vn` | `123456` | **veteran** |
| `user@ccb.vn` | `123456` | **user** |

### 3.5. Dữ liệu demo tự động (lần chạy đầu)

Sau migration, khi chạy `dotnet run` lần đầu (môi trường Development), hệ thống tự nạp dữ liệu demo từ `CCB_API/Data/Seed/demo_data.json` nếu database chưa có dữ liệu vùng miền (`Regions` trống).

Dữ liệu demo gồm: tỉnh/thành, đơn vị quân sự, thời kỳ lịch sử, cựu chiến binh, sự kiện cộng đồng, sự kiện lịch sử, bài viết, tags, v.v.

> **Cập nhật seed từ DB hiện tại** (khi bạn thêm/sửa dữ liệu test trên máy dev):
> ```bash
> dotnet run --project tools/seeds/SeedExporter
> ```
> File `demo_data.json` sẽ được ghi lại — commit file này để máy khác có cùng dữ liệu test.

---

## Bước 4 — Chạy Backend

```bash
dotnet run
# Mặc định: http://localhost:5112 (Properties/launchSettings.json)
```

Xem dòng `Now listening on:` để biết URL:

```
info: Now listening on: http://localhost:5112
```

> 📌 Port chuẩn: **5112** (khớp `CCB_WEB/.env` → `VITE_API_URL`).

---

## Bước 5 — Test trên Swagger

### 5.1. Mở Swagger

```
http://localhost:5112/swagger
```

### 5.2. Đăng nhập

1. Tìm **POST /api/auth/login** → bấm **Try it out**
2. Nhập:

```json
{
  "account": "admin@ccb.vn",
  "password": "123456"
}
```

3. Bấm **Execute**
4. Copy `accessToken` từ response

### 5.3. Authorize

1. Bấm nút **Authorize** 🔓 (góc phải trên)
2. Nhập: `Bearer <paste token vào đây>`
3. Bấm **Authorize** → **Close**

### 5.4. Thử các API

- **GET /api/users** → danh sách users (cần admin)
- **GET /api/veterans** → danh sách CCB (public)
- **GET /api/dashboard/dt1** → thống kê
- **POST /api/veterans** → tạo CCB mới

---

## Bước 6 — Test trên Postman

### Đăng nhập

- **POST** `http://localhost:5112/api/auth/login`
- Body → raw → JSON:

```json
{
  "account": "admin@ccb.vn",
  "password": "123456"
}
```

- Copy `accessToken` từ response

### Gắn token cho các request sau

- Tab **Authorization** → Type: **Bearer Token** → dán token

### Một số API mẫu

| Method | URL | Mô tả |
|---|---|---|
| GET | `/api/auth/me` | Thông tin cá nhân |
| GET | `/api/users` | DS users (admin) |
| GET | `/api/veterans` | DS cựu chiến binh |
| POST | `/api/veterans` | Tạo CCB |
| GET | `/api/community-events` | DS sự kiện |
| POST | `/api/community-events` | Tạo sự kiện |
| GET | `/api/historical-events` | DS sự kiện lịch sử |
| POST | `/api/articles` | Tạo bài viết |
| GET | `/api/dashboard/dt1` | Thống kê ĐT1 |
| GET | `/api/dashboard/dt2` | Thống kê ĐT2 |
| GET | `/api/tags` | DS tags |
| POST | `/api/media/upload` | Upload file |
| GET | `/api/audit-logs` | Nhật ký (admin) |

---

## Bước 7 — Chạy Frontend

Mở terminal thứ hai tại thư mục gốc của repo.

```bash
cd CCB_WEB
npm ci
```

Tạo file `CCB_WEB/.env` với URL gốc của API. Ứng dụng tự thêm đường dẫn `/api`.

```
VITE_API_URL=http://localhost:5112
```

```bash
npm run dev
```

Mở: `http://localhost:5173`

## Xử lý lỗi

| Lỗi | Cách fix |
|---|---|
| `password authentication failed` | Sai mật khẩu postgres → sửa trong appsettings. Hoặc sai port → thử 5432/5433 |
| `MissingMethodException: ArgumentIsEmpty` | Chạy `dotnet tool uninstall --global dotnet-ef` rồi `dotnet tool install --global dotnet-ef --version 10.0.0` |
| `dotnet ef` not found | `dotnet tool install --global dotnet-ef --version 10.0.0` rồi restart terminal |
| `relation already exists` | Kiểm tra chuỗi kết nối và bảng `__EFMigrationsHistory`. Nếu cần chạy thử trên DB trống, tạo database local mới rồi áp dụng migration. |
| `401 Unauthorized` | Chưa gửi token → thêm `Authorization: Bearer <token>` |
| `403 Forbidden` | Token không đủ quyền → dùng `admin@ccb.vn` |
| WebRootPath not found | Bình thường, bỏ qua — chỉ cảnh báo thiếu folder wwwroot |
