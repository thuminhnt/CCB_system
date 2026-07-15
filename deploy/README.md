# Deploy — Open Graph meta proxy (mode B)

> Hướng dẫn deploy full stack (Vercel / Azure / Supabase) + checklist secret: **[`doc/DEPLOY.md`](../doc/DEPLOY.md)**.

Share URLs stay pretty (`/history/:slug`, `/news/:slug`, `/community/:slug`).
Crawlers (Facebook, Zalo, Google, …) receive HTML with `og:*` from the API; browsers still get the SPA.

## Architecture

```
Browser  →  /history/dien-bien-phu  →  static index.html (SPA)
Bot UA   →  /history/dien-bien-phu  →  proxy → GET /api/meta/history/dien-bien-phu  (og HTML)
```

## Configure API (`appsettings` / env)

| Key | Meaning |
|-----|---------|
| `App:FrontendBaseUrl` | Public SPA origin used in `og:url` / canonical (e.g. `https://ccb.example.com`) |
| `App:PublicApiBaseUrl` | Public API origin for absolute `og:image` (e.g. `https://api.ccb.example.com`). Empty = derive from request / `X-Forwarded-*` |
| `App:SiteName` | `og:site_name` (default `CCB`) |

## Vercel (frontend) — preferred for this project

CCB_WEB uses Routing Middleware (`middleware.ts`) instead of Nginx:

1. Deploy root / project = `CCB_WEB`
2. Vercel Environment Variables:
   - `VITE_API_URL` = public Azure API URL (browser)
   - `API_BASE_URL` = same URL (middleware → fetch `/api/meta/...`) — set for Production + Preview
3. On Azure API: `App:FrontendBaseUrl` = your Vercel domain (`https://….vercel.app` or custom domain)
4. After deploy, test:

```bash
curl -A "facebookexternalhit/1.1" -sL "https://YOUR_VERCEL/history/YOUR_SLUG" | head
# Expect HTML with og:title (header X-CCB-Meta-Proxy: 1)
```

Facebook debugger: https://developers.facebook.com/tools/debug/

## Nginx (VPS alternative)

1. Copy snippets from `nginx.ccb-meta.conf` into your site config.
2. Ensure `/api/` is already proxied to the ASP.NET API.
3. Reload nginx: `nginx -t && systemctl reload nginx`

### Quick test

```bash
# Should return HTML with og:title (not the SPA shell)
curl -A "facebookexternalhit/1.1" -sL "https://YOUR_DOMAIN/history/YOUR_SLUG" | head

# Direct API check
curl -sL "https://YOUR_API/api/meta/history/YOUR_SLUG" | head
```

Facebook debugger: https://developers.facebook.com/tools/debug/

## IIS (Windows)

Use URL Rewrite + ARR. Condition on `{HTTP_USER_AGENT}` matching bot patterns, rewrite to
`/api/meta/{R:1}/{R:2}` on the API site, or reverse-proxy that path. See `iis-urlrewrite-meta.xml`.

## Share button

No FE change required for mode B — users still share `/history/:slug`. The edge proxy chooses human vs bot response.
