# Deploy CCB System (Vercel + Railway + Supabase)

Hướng dẫn deploy production và checklist **không lộ secret**.  
Meta / slug (OG proxy) chi tiết kỹ thuật: [`../deploy/README.md`](../deploy/README.md).

## Kiến trúc đề xuất (khuyến nghị đồ án)

| Thành phần | Nơi deploy | Ghi chú |
|------------|------------|---------|
| `CCB_WEB` (React/Vite) | **Vercel** | Đã có project `ccb-web` — `middleware.ts` bắt bot → `/api/meta/...` |
| `CCB_API` (.NET 10) | **Railway** (Docker) | Không sleep kiểu free Render; nhanh deploy hơn Azure lần đầu |
| PostgreSQL | **Supabase** (chỉ Postgres) | Auth/JWT vẫn ở CCB_API — Supabase **không** host .NET |

Azure App Service vẫn dùng được (mục 3b); không bắt buộc.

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
| Railway API | Variables trên Railway dashboard / `railway variables` — **không** commit secret |
| Vercel FE | Project → Settings → Environment Variables: `VITE_API_URL`, `API_BASE_URL`, `VITE_GOOGLE_CLIENT_ID` |

### Nếu secret đã từng nằm trong repo

1. **Đổi ngay**: mật khẩu Postgres, Gmail App Password, Gemini API key, JWT key.  
2. Không rely “xóa file là xong” nếu đã push remote — key cũ coi như lộ.  
3. Sau khi scrub, commit bản placeholder; secret chỉ còn trên local/portal.

---

## 1. Chuẩn bị thông tin (gửi người deploy / AI agent)

```text
Hướng: Vercel + Railway + Supabase
Supabase DB password / URI: […]
Jwt:Key (≥32 ký tự): […]
Google Client ID: […]
(Tuỳ chọn) SMTP / Cloudinary / Gemini
```

FE đã deploy: `https://ccb-web-lyart.vercel.app`

---

## 2. Supabase (PostgreSQL)

1. Dashboard → **Database** → Connection string. Dùng **URI** (Transaction / Session pooler đều được; với EF thường dùng **direct** `db.*.supabase.co:5432` lúc migrate).  
2. Local / Railway set:

`ConnectionStrings__DefaultConnection=<chuỗi>`

Ví dụ dạng Npgsql:

`Host=db.xxxx.supabase.co;Port=5432;Database=postgres;Username=postgres;Password=YOUR_PASSWORD;SSL Mode=Require;Trust Server Certificate=true`

3. Migrate schema (máy có .NET SDK):

```bash
cd CCB_API
$env:ConnectionStrings__DefaultConnection="…Supabase…"
dotnet ef database update
```

4. **Không** dùng Supabase Auth thay JWT CCB.

---

## 3. Railway — CCB_API (khuyến nghị)

Repo đã có `CCB_API/Dockerfile` + `railway.toml`.

### Portal (nhanh)

1. [railway.app](https://railway.app) → New Project → **Deploy from GitHub** → repo `CCB_system`.  
2. **Root Directory** = `CCB_API` (hoặc service chỉ trỏ Dockerfile trong `CCB_API`).  
3. Generate domain (Settings → Networking → Public domain).  
4. Variables:

| Variable | Giá trị |
|----------|---------|
| `ConnectionStrings__DefaultConnection` | Supabase (như trên) |
| `Jwt__Key` | secret ≥32 ký tự |
| `Jwt__Issuer` | `veteran-system-api` |
| `Jwt__Audience` | `veteran-system-web` |
| `App__FrontendBaseUrl` | `https://ccb-web-lyart.vercel.app` |
| `App__PublicApiBaseUrl` | `https://YOUR-API.up.railway.app` |
| `Cors__AllowedOrigins__0` | `https://ccb-web-lyart.vercel.app` |
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `Assistant__ApiKey` / `Smtp__*` | tuỳ chọn |

5. Deploy xong → mở `https://YOUR-API.up.railway.app/api/tags` (healthcheck path).

### CLI

```bash
cd CCB_API
npx @railway/cli login
npx @railway/cli init
npx @railway/cli up
```

---

## 3b. Azure — CCB_API (tuỳ chọn)

Dùng khi cần ghi Azure vào báo cáo. App Service / Container Apps + cùng bộ biến môi trường như mục 3.

---

## 4. Vercel — CCB_WEB

Đã có production. Sau khi có URL Railway, set env và **Redeploy**:

| Biến | Giá trị |
|------|---------|
| `VITE_API_URL` | `https://YOUR-API.up.railway.app` (không `/` cuối) |
| `API_BASE_URL` | **Cùng** URL — middleware OG |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client id |

```bash
cd CCB_WEB
npx vercel env add VITE_API_URL production --value "https://YOUR-API.up.railway.app" --yes
npx vercel env add API_BASE_URL production --value "https://YOUR-API.up.railway.app" --yes
npx vercel deploy --prod --yes --scope thu-team
```

Test OG:

```bash
curl -A "facebookexternalhit/1.1" -sL "https://ccb-web-lyart.vercel.app/history/YOUR_SLUG"
```

Chi tiết middleware: [`deploy/README.md`](../deploy/README.md).

---

## 5. Thứ tự triển khai

1. Scrub secret (mục 0).  
2. Supabase + `dotnet ef database update`.  
3. Railway API + variables.  
4. Vercel env → URL Railway + redeploy.  
5. Google OAuth origins = domain Vercel.  
6. Test login + slug + share preview.

---

## 6. Docker?

- Vercel / Supabase: không cần.  
- **Railway (cách này): có** — `CCB_API/Dockerfile` (đã chuẩn bị).  
- Azure App Service: có thể không Docker nếu runtime .NET 10 sẵn.

---

## 7. File liên quan

| Path | Vai trò |
|------|---------|
| `CCB_API/Dockerfile` | Image API cho Railway |
| `CCB_API/railway.toml` | Build/deploy Railway |
| `CCB_WEB/middleware.ts` | Bot UA → OG HTML |
| `CCB_WEB/vercel.json` | SPA rewrite |
| `deploy/README.md` | Meta proxy |
| `doc/DEPLOY.md` | File này |
