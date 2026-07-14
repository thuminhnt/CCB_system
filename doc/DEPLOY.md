# Deploy CCB System (Vercel + Azure + Supabase)

Hướng dẫn deploy production và checklist **không lộ secret**.  
Meta / slug (OG proxy) chi tiết kỹ thuật: [`../deploy/README.md`](../deploy/README.md).

## Kiến trúc đề xuất

| Thành phần | Nơi deploy | Ghi chú |
|------------|------------|---------|
| `CCB_WEB` (React/Vite) | **Vercel** | Có `middleware.ts` bắt bot UA → `/api/meta/...` |
| `CCB_API` (.NET 10) | **Azure App Service** (hoặc Container Apps) | Vercel không chạy API .NET |
| PostgreSQL | **Supabase** (chỉ Postgres) | Auth/JWT vẫn ở CCB_API |

Không bắt buộc đủ 3 nếu chỉ demo nội bộ; có thể thay Azure bằng Render / Railway / VM.

---

## 0. Checklist bảo mật (đọc trước khi push / deploy)

### Không được commit / đưa lên Git

| File / pattern | Lý do |
|----------------|--------|
| `CCB_WEB/.env` | `VITE_*` + secret FE |
| `CCB_API/appsettings.*.local.json` | Secret thật máy local (đã trong `.gitignore`) |
| Connection string có password | DB |
| `Smtp:Password`, `Assistant:ApiKey`, `Jwt:Key`, Cloudinary secret | Credential |
| Azure / Supabase / Vercel tokens | Access cloud |

`.gitignore` bỏ qua (không commit):

- `CCB_WEB/.env` (giữ `.env.example`)
- `CCB_API/appsettings.*.local.json`
- `CCB_API/appsettings.Development.json` (mẫu: `appsettings.Development.json.example`)
- `CCB_API/appsettings.Production.json` (nếu có)
- `secrets.json`, `*.pem`, `credentials.json`, …

### File được commit nhưng **không được chứa secret thật**

| File | Được phép | Cấm |
|------|-----------|-----|
| `CCB_API/appsettings.json` | Cấu hình rỗng / mặc định non-secret | Password SMTP, API key, connection string |
| `CCB_API/appsettings.Development.json.example` | Placeholder (`YOUR_…`, chuỗi rỗng) | Password / key thật |
| `CCB_WEB/.env.example` | Tên biến + ví dụ giả | Token thật |
| `Authentication:Google:ClientId` | Có thể để trống trong repo; set ở local/portal | Client **secret** |

### Secret để ở đâu khi chạy thật

| Môi trường | Cách |
|------------|------|
| Dev local | Copy `appsettings.Development.json.example` → `appsettings.Development.json` (optional) + **bắt buộc** `appsettings.Development.local.json` (copy từ `.example`) + `CCB_WEB/.env` |
| Azure API | **Application settings** / Connection strings (portal hoặc `az`) — không ghi secret vào repo |
| Vercel FE | Project → Settings → Environment Variables: `VITE_API_URL`, `API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID` |

### Nếu secret đã từng nằm trong repo

1. **Đổi ngay**: mật khẩu Postgres, Gmail App Password, Gemini API key, JWT key.  
2. Không rely “xóa file là xong” nếu đã push remote — key cũ coi như lộ.  
3. Sau khi scrub, commit bản placeholder; secret chỉ còn trên local/portal.

---

## 1. Chuẩn bị thông tin (gửi người deploy / AI agent)

```text
Hướng: Full Vercel + Azure + Supabase
Supabase: [tạo mới / project ref=…]
Connection string Postgres: [URI hoặc Host=…;Password=…]
Vercel: [personal / team=…] — GitHub repo đã push chưa: [có/chưa]
Azure API URL: [chưa có | https://….azurewebsites.net]
Jwt:Key (≥32 ký tự): […]
Google Client ID: […]
(Tuỳ chọn) SMTP / Cloudinary / Gemini
```

---

## 2. Supabase (PostgreSQL)

1. Tạo project → Database → Connection string (URI hoặc params).  
2. Trên máy / Azure, set:

`ConnectionStrings__DefaultConnection=<chuỗi Postgres Supabase>`

3. Chạy schema (một trong hai):

```bash
cd CCB_API
dotnet ef database update
```

(hoặc publish API lần đầu và đảm bảo migration chạy theo quy trình team — hiện seed Development chỉ khi env Development).

4. **Không** dùng Supabase Auth thay JWT CCB trừ khi chủ đích refactor.

---

## 3. Azure — CCB_API

1. Tạo **App Service** hỗ trợ **.NET 10** (nếu runtime chưa có → Container Apps + Dockerfile).  
2. Application settings tối thiểu:

| Setting | Ví dụ |
|---------|--------|
| `ConnectionStrings__DefaultConnection` | Supabase |
| `Jwt__Key` | secret dài |
| `Jwt__Issuer` / `Jwt__Audience` | khớp code |
| `App__FrontendBaseUrl` | `https://xxx.vercel.app` |
| `App__PublicApiBaseUrl` | `https://xxx.azurewebsites.net` |
| `Cors__AllowedOrigins__0` | `https://xxx.vercel.app` |
| `Assistant__ApiKey` | (nếu dùng AI) |
| `Smtp__*` | (nếu gửi mail) |

3. Bật HTTPS; CORS chỉ origin Vercel (+ custom domain).  
4. Smoke: `GET /swagger` hoặc `GET /api/meta/history/{slug}` với slug đã publish.

---

## 4. Vercel — CCB_WEB

1. Import repo, **Root Directory** = `CCB_WEB`.  
2. Build: `npm run build` (Vite).  
3. Env (Production + Preview):

| Biến | Giá trị |
|------|---------|
| `VITE_API_URL` | URL Azure API (không dấu `/` cuối) |
| `API_BASE_URL` | **Cùng** URL đó — middleware OG cần |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client id |

4. `vercel.json` + `middleware.ts` đã có trong repo: SPA rewrite + bot → meta API.  
5. Test OG:

```bash
curl -A "facebookexternalhit/1.1" -sL "https://YOUR_VERCEL/history/YOUR_SLUG"
```

Expect: HTML có `og:title`, header `X-CCB-Meta-Proxy: 1`.

Chi tiết middleware / Nginx / IIS: [`deploy/README.md`](../deploy/README.md).

---

## 5. Thứ tự triển khai khuyến nghị

1. Scrub secret khỏi Git (mục 0) + đổi key đã lộ.  
2. Supabase + `dotnet ef database update`.  
3. Deploy API Azure + env.  
4. Deploy FE Vercel + env trỏ Azure.  
5. Sửa Google OAuth authorized origins / redirect URIs (domain Vercel).  
6. Test login, một trang slug, Share preview (Facebook Sharing Debugger).

---

## 6. Không cần Docker?

- Vercel FE: **không**.  
- Supabase DB: **không**.  
- Azure App Service chạy .NET trực tiếp: **không** bắt buộc.  
- Docker chỉ khi dùng Container Apps / host không có runtime .NET 10.

---

## 7. File liên quan trong repo

| Path | Vai trò |
|------|---------|
| `CCB_WEB/middleware.ts` | Bot UA → OG HTML |
| `CCB_WEB/vercel.json` | SPA rewrite |
| `CCB_WEB/.env.example` | Mẫu env FE |
| `CCB_API/appsettings.Development.local.json.example` | Mẫu secret API local |
| `deploy/README.md` | Meta proxy (Vercel / Nginx / IIS) |
| `deploy/nginx.ccb-meta.conf` | VPS Nginx (không dùng trên Vercel) |
| `doc/DEPLOY.md` | File này |
