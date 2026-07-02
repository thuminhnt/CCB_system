import { useEffect } from "react";

type PageMetaProps = {
  title: string;
  description?: string;
  /** Ảnh đại diện khi chia sẻ (og:image / twitter:image). URL tuyệt đối. */
  image?: string | null;
  /** URL chuẩn của trang (og:url). Mặc định lấy window.location.href. */
  url?: string | null;
};

function upsertMeta(
  name: string,
  content: string,
  attr: "name" | "property" = "name"
) {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function PageMeta({ title, description, image, url }: PageMetaProps) {
  useEffect(() => {
    const fallback = "CCB";
    const resolvedTitle = title || fallback;
    const resolvedUrl =
      url ?? (typeof window !== "undefined" ? window.location.href : "");

    document.title = resolvedTitle;
    upsertMeta("og:title", resolvedTitle, "property");
    upsertMeta("og:type", "article", "property");
    upsertMeta("twitter:title", resolvedTitle);
    upsertMeta("twitter:card", image ? "summary_large_image" : "summary");

    if (description) {
      upsertMeta("description", description);
      upsertMeta("og:description", description, "property");
      upsertMeta("twitter:description", description);
    }
    if (resolvedUrl) {
      upsertMeta("og:url", resolvedUrl, "property");
    }
    if (image) {
      upsertMeta("og:image", image, "property");
      upsertMeta("twitter:image", image);
    }

    return () => {
      document.title = fallback;
    };
  }, [title, description, image, url]);

  return null;
}
