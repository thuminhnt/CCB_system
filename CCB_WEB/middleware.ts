import { next } from "@vercel/functions";

/**
 * Mode B on Vercel: share bots get Open Graph HTML from the API;
 * browsers continue to the Vite SPA (pretty URLs unchanged).
 *
 * Set API_BASE_URL (or VITE_API_URL) in Vercel project env to the public Azure API origin.
 */

const DETAIL_PATH =
  /^\/(history|news|community)\/([^/]+)\/?$/;

const SHARE_BOT_UA =
  /facebookexternalhit|Facebot|FacebookBot|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|TelegramBot|SkypeUriPreview|Zalo|zalo|ZaloBot|Googlebot|Bingbot|DuckDuckBot|Baiduspider|YandexBot|Embedly|Quora\sLink\sPreview|outbrain|vkShare|W3C_Validator/i;

export const config = {
  matcher: ["/history/:slug*", "/news/:slug*", "/community/:slug*"],
};

function resolveApiBase(): string | null {
  const raw =
    process.env.API_BASE_URL?.trim() ||
    process.env.VITE_API_URL?.trim() ||
    "";
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

export default async function middleware(request: Request) {
  const ua = request.headers.get("user-agent") ?? "";
  if (!SHARE_BOT_UA.test(ua)) {
    return next();
  }

  const { pathname } = new URL(request.url);
  const match = DETAIL_PATH.exec(pathname);
  if (!match) {
    return next();
  }

  const apiBase = resolveApiBase();
  if (!apiBase) {
    return next();
  }

  const kind = match[1];
  const slug = match[2];
  const metaUrl = `${apiBase}/api/meta/${kind}/${encodeURIComponent(slug)}`;

  try {
    const upstream = await fetch(metaUrl, {
      headers: {
        Accept: "text/html",
        "User-Agent": ua,
      },
    });

    const html = await upstream.text();
    return new Response(html, {
      status: upstream.status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        Vary: "User-Agent",
        "X-CCB-Meta-Proxy": "1",
      },
    });
  } catch {
    // API unreachable — fall back to SPA rather than breaking the crawl badly
    return next();
  }
}
