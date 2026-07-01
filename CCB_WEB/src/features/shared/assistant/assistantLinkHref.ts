import type { AssistantLink } from "@/features/shared/assistant/assistant.types";

export function assistantLinkHref(link: AssistantLink): string {
  if (link.type === "route" && link.slug) return link.slug;

  switch (link.type) {
    case "veteran":
      return `/veterans/${link.id}`;
    case "community_event":
      return `/events/${link.id}`;
    case "historical_event":
      return link.slug ? `/history/${link.slug}` : "/history";
    case "article":
      return link.slug ? `/news/${link.slug}` : "/news";
    default:
      return "/search";
  }
}

export function isAssistantLinkExternal(link: AssistantLink): boolean {
  return link.type === "route" && Boolean(link.slug?.startsWith("http"));
}
