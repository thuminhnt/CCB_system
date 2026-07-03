const BLOCKED_TAGS = /<\/?(script|style|iframe|object|embed|link|meta)[^>]*>/gi;

export function stripHtml(html: string): string {
  return html
    .replace(BLOCKED_TAGS, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeRichHtml(html: string): string {
  if (!html?.trim()) return "";

  let safe = html
    .replace(BLOCKED_TAGS, "")
    .replace(/\son\w+\s*=\s*(['"]).*?\1/gi, "")
    .replace(/\s(href|src)\s*=\s*(['"])\s*javascript:[^'"]*\2/gi, "");

  if (!safe.includes("<")) {
    return safe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br />");
  }

  return safe;
}

export function isRichHtml(text: string | null | undefined): boolean {
  return Boolean(text && /<[a-z][\s\S]*>/i.test(text));
}
