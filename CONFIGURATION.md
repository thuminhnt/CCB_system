# CCB System — Hướng dẫn chạy và triển khai

[Trang dự án](README.md) · [Web demo](https://ccb-system.vercel.app) · [Đăng nhập](https://ccb-system.vercel.app/login) · [Kiểm tra API](https://ccbsystem-production-c45efb63.up.railway.app/api/tags)

Để xem nhanh, dùng các liên kết trên. Để chạy độc lập trên máy, làm lần lượt từ mục 1 đến 4. Các mục sau hướng dẫn kết nối dịch vụ, kiểm thử và triển khai.

## 1. Chuẩn bị

| Thành phần | Yêu cầu | Lệnh kiểm tra |
| --- | --- | --- |
| Backend | .NET SDK 10, EF Core 10, ASP.NET Core | `dotnet --list-sdks` |
| Database | PostgreSQL đang chạy, tài khoản có quyền tạo database và bảng | `psql --version` |
| Frontend | Node.js 22.12+ và npm | `node -v`, `npm -v` |
| Mã nguồn | Git | `git --version` |

```sh
git clone https://github.com/thuminhnt/CCB_system.git
cd CCB_system
```

Các lệnh dưới đây dùng PowerShell. Trên macOS/Linux dùng `cp -n` thay cho `Copy-Item` nếu file đích chưa tồn tại. Mỗi terminal mới bắt đầu tại thư mục gốc `CCB_system`.

## 2. Tạo database và cấu hình API

Trong pgAdmin chọn **Servers → PostgreSQL → Databases → Create → Database**, đặt tên `ccb_system` rồi lưu. Hoặc dùng dòng lệnh sau, thay cổng và tên người dùng theo máy.

```sh
psql -h localhost -p 5432 -U postgres -d postgres -c "CREATE DATABASE ccb_system;"
```

Trong terminal thứ nhất, tạo các file cấu hình một lần. Nếu đã có file cá nhân, giữ nguyên và đối chiếu với mẫu.

```powershell
cd CCB_API
if (!(Test-Path appsettings.Development.json)) { Copy-Item appsettings.Development.json.example appsettings.Development.json }
if (!(Test-Path appsettings.Development.local.json)) { Copy-Item appsettings.Development.local.json.example appsettings.Development.local.json }
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"
```

Mở `CCB_API/appsettings.Development.local.json`. Dán chuỗi ngẫu nhiên vừa tạo vào `Jwt.Key`. Giữ kín giá trị này. Cập nhật `ConnectionStrings.DefaultConnection` bằng thông tin PostgreSQL của máy. Đây là hai nhóm bắt buộc trong file mẫu.

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Port=5432;Database=ccb_system;Username=postgres;Password=YOUR_POSTGRES_PASSWORD"
  },
  "Jwt": {
    "Key": "REPLACE_WITH_GENERATED_KEY",
    "Issuer": "veteran-system-api",
    "Audience": "veteran-system-web",
    "AccessTokenExpirationMinutes": 15,
    "RefreshTokenExpirationDays": 7
  }
}
```

Giữ các nhóm còn lại của mẫu để cấu hình ở mục 5. API đọc `appsettings.{Environment}.local.json` sau cấu hình mặc định. Chỉ dùng database riêng cho phát triển. Tránh chạy seed hoặc bộ test ghi dữ liệu vào Supabase đang phục vụ web.

## 3. Migration và backend

Tiếp tục trong `CCB_API`. Nếu đã có công cụ EF Core 10, bỏ qua dòng cài đặt. Nếu cần đổi phiên bản, dùng `dotnet tool update --global dotnet-ef --version 10.0.0`.

```sh
dotnet tool install --global dotnet-ef --version 10.0.0
dotnet restore
dotnet ef database update
dotnet run --launch-profile http
```

Lệnh cập nhật áp dụng migration hiện có. Không cần tạo migration mới khi vừa clone. Chờ dòng `Now listening on: http://localhost:5112`. Giữ terminal này chạy, mở [API tags](http://localhost:5112/api/tags) và [Swagger](http://localhost:5112/swagger).

Trong Development, khi khởi động, bộ seed kiểm tra và nạp dữ liệu mẫu từ [demo_data.json](CCB_API/Data/Seed/demo_data.json), gồm khu vực, đơn vị, giai đoạn, hồ sơ CCB, sự kiện, tin tức và thẻ. Nếu cần xuất lại dữ liệu mẫu, từ gốc repo chạy `dotnet run --project tools/seeds/SeedExporter` trên database thử nghiệm. Công cụ ghi lại file seed. Kiểm tra dữ liệu cá nhân trước khi commit.

## 4. Frontend và tài khoản mẫu

Terminal thứ hai tại gốc repo

```powershell
cd CCB_WEB
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm ci
npm run dev
```

Đặt `VITE_API_URL=http://localhost:5112` trong `CCB_WEB/.env`. Ứng dụng tự thêm `/api`. Khởi động lại Vite sau khi sửa file. Mở [trang chủ](http://localhost:5173) hoặc [đăng nhập](http://localhost:5173/login).

| Vai trò seed | Email | Mật khẩu mẫu | Điểm bắt đầu |
| --- | --- | --- | --- |
| Thành viên | `user@ccb.vn` | `123456` | [Trang chủ](http://localhost:5173/) |
| Cựu chiến binh | `veteran@ccb.vn` | `123456` | [Cổng CCB](http://localhost:5173/veteran/home) |
| Quản trị | `admin@ccb.vn` | `123456` | [Tổng quan](http://localhost:5173/admin/dashboard) |

Đăng xuất ở menu tài khoản trước khi đổi vai trò. Các mật khẩu này chỉ dành cho dữ liệu mẫu. Khi vận hành thực tế, đổi mật khẩu quản trị, tách tài khoản demo khỏi dữ liệu thật và kiểm soát quyền ghi.

## 5. Dịch vụ tích hợp

Dùng các nhóm JSON dưới đây trong file local. Trên Railway đổi dấu `:` trong đường dẫn thành `__`, ví dụ `Assistant__ApiKey`. Chỉ đưa biến công khai vào frontend.

| Nhóm | Cấu hình | Cách kiểm tra |
| --- | --- | --- |
| Google | Tạo OAuth client loại Web application. Thêm JavaScript origin `http://localhost:5173` và tên miền web khi deploy. Điền `Authentication:Google:ClientId` ở API. | `GET /api/auth/google/client-id` trả Client ID công khai. Chọn Google trên trang đăng nhập, mở hồ sơ rồi tải lại. Không cần client secret trên web. |
| Groq | `Assistant:Enabled=true`, `Assistant:BaseUrl=https://api.groq.com/openai/v1`, `Assistant:Model=openai/gpt-oss-20b`, `Assistant:ApiKey` là khoá riêng của bạn. | Mở trợ lý và hỏi “Làm sao tìm đồng đội?”. Có nhãn AI khi dùng mô hình. Nếu thiếu khoá hoặc dịch vụ lỗi, trợ lý có thể dùng hướng dẫn và tra cứu có sẵn. |
| Lưu trữ | Điền `Cloudinary:CloudName`, `Cloudinary:ApiKey`, `Cloudinary:ApiSecret` cho chức năng tải tệp. | Trên máy thử, mở Thư viện số của Admin và tải một ảnh mẫu. |
| Email | Điền `Smtp:Host`, `Port`, `EnableSsl`, `FromEmail`, `FromName`, `Password` trong nhóm Smtp. Mẫu Gmail dùng `smtp.gmail.com`, cổng 587, SSL bật và mật khẩu ứng dụng. | Thử Quên mật khẩu bằng hộp thư thử nghiệm, kiểm tra cả thư rác. |
| Đường dẫn | `App:FrontendBaseUrl=http://localhost:5173`, `App:PublicApiBaseUrl=http://localhost:5112`, `App:SiteName=CCB`. Thêm origin web vào mảng `Cors:AllowedOrigins` khi đổi cổng. | Kiểm tra liên kết đặt lại mật khẩu, chia sẻ và kênh SignalR `/hubs/notifications`. |

## 6. Kiểm thử

Swagger chỉ mở trong Development. Dùng **POST /api/auth/login → Try it out → Execute** hoặc trong Postman chọn **Body → raw → JSON** tại `http://localhost:5112/api/auth/login`.

```json
{ "account": "admin@ccb.vn", "password": "123456" }
```

Lấy `data.accessToken` trong phản hồi. Trong Postman chọn **Authorization → Bearer Token**, dán token. Khi gọi HTTP trực tiếp dùng header `Authorization: Bearer <token>`. Không chụp token trong báo cáo.

| Nghiệp vụ | Endpoint tiêu biểu |
| --- | --- |
| Phiên và hồ sơ | `GET /api/auth/me`, `POST /api/auth/refresh`, `GET /api/notifications` |
| Hồ sơ CCB | `GET /api/veterans`, `GET /api/veterans/me`, `GET /api/veterans/map`, `GET /api/veteran-connections` |
| Lịch sử, tin và tra cứu | `GET /api/historical-events`, `GET /api/articles`, `GET /api/media`, `GET /api/search?q=Hanoi` |
| Cộng đồng | `GET /api/community-events`, `GET /api/community-posts`, `GET /api/community-appeals` |
| Quản trị | `GET /api/users`, `GET /api/dashboard/dt1`, `GET /api/dashboard/dt2`, `GET /api/audit-logs` |
| Thử ghi ở local | `POST /api/veterans`, `POST /api/community-events`, `POST /api/articles`, `POST /api/media/upload` |

Kiểm tra nhanh theo [video](README.md#video-walkthrough). Thử lưu và bỏ lưu một bài, xem lịch đăng ký của CCB, rồi bấm **Tổng CCB** ở dashboard admin. Tab hồ sơ CCB phải giữ nguyên sau khi tải lại.

Chạy kiểm thử giao diện trong terminal thứ ba, khi cả web và API local đang chạy.

```sh
cd tests/e2e
npm ci
npx playwright install chromium
npx playwright test portal-smoke.spec.ts
```

Các bài test khác có thể tạo hoặc xuất bản nội dung. Chỉ dùng cơ sở dữ liệu thử có thể khôi phục. Xem [kịch bản API](tests/api/test_all_apis.ps1) trước khi chạy và kiểm tra URL đích. Trong `CCB_WEB`, chạy `npm run build` để kiểm tra TypeScript và tạo `dist`. Chạy `npm run preview` để xem bản build, nhớ cho phép origin preview ở CORS và Google nếu thử đăng nhập.

## 7. Triển khai

**Kiến trúc** — Vercel chạy React/Vite, Railway chạy ASP.NET Core bằng Docker, Supabase cung cấp PostgreSQL. Mỗi môi trường cần cấu hình riêng. Không đưa file local, mật khẩu, chuỗi kết nối, khoá ký JWT hay khoá dịch vụ lên Git. Nếu từng để lộ, thu hồi và tạo khoá mới ở nhà cung cấp.

### Supabase

Tạo hoặc chọn dự án PostgreSQL. Lấy thông tin từ Connect, ưu tiên Session pooler khi môi trường không hỗ trợ địa chỉ kết nối trực tiếp. Giữ nguyên host, port và username của chuỗi được cấp. Chuyển sang dạng Npgsql như `Host=HOST;Port=5432;Database=postgres;Username=USER;Password=PASSWORD;SSL Mode=Require`. Cấu hình trên backend. Sao lưu trước khi chạy migration trên database đã có dữ liệu.

### Railway

Chọn repo, nhánh `main`, thư mục gốc `CCB_API`. [railway.toml](CCB_API/railway.toml) dùng [Dockerfile](CCB_API/Dockerfile), lắng nghe biến `PORT` và kiểm tra `/api/tags`. Cấp public domain và đặt các biến sau. Thay URL demo nếu tự triển khai.

| Biến | Giá trị |
| --- | --- |
| `ASPNETCORE_ENVIRONMENT` | `Production` |
| `ConnectionStrings__DefaultConnection` | Chuỗi PostgreSQL ở trên |
| `Jwt__Key` | Khoá ngẫu nhiên riêng, tối thiểu 32 byte |
| `Jwt__Issuer` / `Jwt__Audience` | `veteran-system-api` / `veteran-system-web` |
| `Jwt__AccessTokenExpirationMinutes` / `Jwt__RefreshTokenExpirationDays` | `15` / `7` |
| `App__FrontendBaseUrl` / `Cors__AllowedOrigins__0` | `https://ccb-system.vercel.app` |
| `App__PublicApiBaseUrl` | `https://ccbsystem-production-c45efb63.up.railway.app` |
| `App__SiteName` | `CCB System` |
| `Authentication__Google__ClientId` | Client ID của ứng dụng web |
| `Assistant__Enabled`, `Assistant__BaseUrl`, `Assistant__Model`, `Assistant__ApiKey` | Theo mục 5, đủ cả địa chỉ Groq và tên mô hình |
| `Cloudinary__*`, `Smtp__*` | Tạo từng biến cho từng thuộc tính ở mục 5 |

Ở ngoài Development, ứng dụng gọi migration khi khởi động. Chỉ đặt `CCB_SEED_DEMO=true` nếu chủ động cần nạp dữ liệu mẫu trên database demo. Kiểm tra log và gọi `GET /api/tags` trước khi cấu hình web. Nếu dùng CLI cho dự án mới, chạy `npx @railway/cli login`, `npx @railway/cli init`, sau đó `npx @railway/cli up` trong `CCB_API`. Với dự án có sẵn, liên kết đúng service trước khi deploy. Có thể chạy cùng API trên Azure App Service hoặc Container Apps với .NET 10 và các biến tương ứng.

### Vercel

Chọn root `CCB_WEB`, preset Vite, lệnh `npm run build`, output `dist`. Đặt cả `VITE_API_URL` và `API_BASE_URL` bằng URL gốc của API, không thêm dấu gạch chéo cuối hoặc `/api`. Biến đầu dùng cho trình duyệt, biến sau dùng trong middleware. Cấu hình riêng cho Preview và Production, sau đó redeploy. Nếu dùng `VITE_GOOGLE_CLIENT_ID` dự phòng thì giá trị phải trùng backend.

Đồng bộ origin web thật ở CORS, Google OAuth và `App__FrontendBaseUrl`. Mở thử một liên kết sâu rồi tải lại để kiểm tra [SPA rewrite](CCB_WEB/vercel.json). Kiểm tra đăng nhập, hồ sơ, thông báo, trợ lý, bản đồ và dashboard sau deploy.

### Xem trước liên kết chia sẻ

[Middleware](CCB_WEB/middleware.ts) phục vụ ứng dụng cho người đọc và lấy HTML Open Graph từ API cho bot khi chia sẻ `/history/:slug`, `/news/:slug`, `/community/:slug`. Kiểm tra thẻ `og:title`, `og:image`, URL chuẩn và tên miền ảnh.

```sh
curl -A "facebookexternalhit/1.1" -sL "https://ccb-system.vercel.app/history/ngay-sinh-chu-tich-ho-chi-minh-1890"
curl -sL "https://ccbsystem-production-c45efb63.up.railway.app/api/meta/history/ngay-sinh-chu-tich-ho-chi-minh-1890"
```

Nếu tự host Nginx, dùng [mẫu proxy](deploy/nginx.ccb-meta.conf), trỏ `/api/` tới backend, kiểm tra `nginx -t` trước khi reload. Với IIS, dùng URL Rewrite và ARR theo [mẫu IIS](deploy/iis-urlrewrite-meta.xml). Có thể kiểm tra cache ở [Sharing Debugger](https://developers.facebook.com/tools/debug/).

## 8. Xử lý lỗi

| Dấu hiệu | Kiểm tra |
| --- | --- |
| PostgreSQL báo sai mật khẩu hoặc không kết nối được | Xem lại dịch vụ, host, port, user, database, mật khẩu và SSL. Với Supabase kiểm tra trạng thái project. |
| `dotnet ef` không tìm thấy hoặc `MissingMethodException` | Kiểm tra `dotnet ef --version`, SDK 10, PATH của công cụ .NET và khởi động lại terminal. |
| `relation already exists` | So sánh database đích và `__EFMigrationsHistory`. Dùng database local mới nếu muốn chạy lại từ đầu. |
| API hoặc ảnh không tải | Đối chiếu port, URL Vite, CORS và cấu hình Cloudinary. Kiểm tra thư mục wwwroot nếu dùng tệp cục bộ. |
| 401 hoặc 403 | Đăng nhập lại, kiểm tra Bearer token, quyền của role và thời hạn phiên. |
| Google không hiện hoặc báo 400 | Kiểm tra client ID từ API và origin chính xác gồm giao thức, domain, cổng. Bắt đầu phiên mới từ trang login thay vì dùng lại cửa sổ cũ. |
| Chat chỉ còn gợi ý | Kiểm tra khoá Groq, hạn mức, model, URL và log API. Không đưa khoá vào `VITE_*`. |
| Link chia sẻ thiếu ảnh hoặc web trỏ API cũ | Kiểm tra hai biến Vercel, URL công khai của API và build lại đúng môi trường. |
