# CCB System - Hướng dẫn cài đặt và chạy hệ thống.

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

> ✅ Chỉ cần tạo database trống. Không cần tạo bảng — EF Migration lo hết.

---

## Bước 2 — Cấu hình kết nối

Mở file `CCB_API/appsettings.Development.json`, sửa 2 thứ:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5433;Database=ccb_system;Username=postgres;Password=MẬT_KHẨU_CỦA_BẠN"
  }
}
```

> ⚠️ **Quan trọng:**
> - Thay `MẬT_KHẨU_CỦA_BẠN` bằng mật khẩu postgres thật
> - Nếu cài **1 bản PostgreSQL** → dùng port `5432`
> - Nếu cài **2 bản PostgreSQL** (ví dụ PG17 + PG18) → bản cũ port `5432`, bản mới port `5433`. Xem port trong pgAdmin: chuột phải Server → Properties → Connection → Port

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

```bash
dotnet ef database update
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

### 3.3. Tạo migration

```bash
dotnet ef migrations add InitialCreate
```

> Nếu thấy warnings (dòng vàng `warn:`) → **bình thường**, bỏ qua.
> Chỉ cần cuối cùng hiện `Done.` là thành công.

### 3.4. Áp dụng vào database

```bash
dotnet ef database update
```

**Thành công khi thấy:**

```
Applying migration '..._InitialCreate'.
Done.
```

> ✅ Database giờ có **22 bảng** + **3 tài khoản** có sẵn:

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
> dotnet run --project tools/SeedExporter
> ```
> File `demo_data.json` sẽ được ghi lại — commit file này để máy khác có cùng dữ liệu test.

---

## Bước 4 — Chạy Backend

```bash
dotnet run
```
hoặc
```bash
dotnet run --urls "http://localhost:5062"
```

Xem dòng `Now listening on:` để biết URL:

```
info: Now listening on: http://localhost:5112
```

> 📌 Ghi nhớ port (ví dụ `5112`) cho các bước sau.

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
  "email": "admin@ccb.vn",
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
  "email": "admin@ccb.vn",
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

## Bước 7 — (Tùy chọn) Chạy Frontend

```bash
cd CCB_WEB
npm install
```

Tạo file `.env`:

```
VITE_API_URL=http://localhost:5112/api
```

```bash
npm run dev
```

Mở: `http://localhost:5173`

---

## Tóm tắt nhanh

```
1. pgAdmin → tạo DB "ccb_system"
2. Sửa appsettings → đúng port + password postgres
3. dotnet ef database update → tạo 22 bảng + 3 tài khoản
4. dotnet run → tự nạp dữ liệu demo (lần đầu)
5. Swagger/Postman → login admin@ccb.vn / 123456 → test API
```

---

## Xử lý lỗi

| Lỗi | Cách fix |
|---|---|
| `password authentication failed` | Sai mật khẩu postgres → sửa trong appsettings. Hoặc sai port → thử 5432/5433 |
| `MissingMethodException: ArgumentIsEmpty` | Chạy `dotnet tool uninstall --global dotnet-ef` rồi `dotnet tool install --global dotnet-ef --version 10.0.0` |
| `dotnet ef` not found | `dotnet tool install --global dotnet-ef --version 10.0.0` rồi restart terminal |
| `relation already exists` | Xóa folder `Migrations/`, drop DB trong pgAdmin, tạo DB lại, chạy migration lại |
| `401 Unauthorized` | Chưa gửi token → thêm `Authorization: Bearer <token>` |
| `403 Forbidden` | Token không đủ quyền → dùng `admin@ccb.vn` |
| WebRootPath not found | Bình thường, bỏ qua — chỉ cảnh báo thiếu folder wwwroot |
