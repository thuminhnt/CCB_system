/**
 * Điều hướng theo `type` của notification (backend chưa lưu relatedEntityId nên
 * chỉ deep-link tới khu vực tương ứng, chưa tới từng entity cụ thể).
 */
const TYPE_LINKS: Record<string, string> = {
  connection_request: "/veteran/connections?status=pending",
  connection_update: "/veteran/connections",
  event_registration: "/veteran/registrations",
  post_like: "/posts",
  post_comment: "/posts",
  comment_reply: "/posts",
  veteran_verification_approved: "/profile",
  veteran_verification_rejected: "/profile",
};

export function notificationLink(type: string): string | null {
  return TYPE_LINKS[type] ?? null;
}
