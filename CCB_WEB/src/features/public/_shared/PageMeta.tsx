import { useEffect } from "react";

type PageMetaProps = {
  title: string;
  description?: string;
};

function upsertMeta(name: string, content: string, attr: "name" | "property" = "name") {
  let el = document.querySelector(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function PageMeta({ title, description }: PageMetaProps) {
  useEffect(() => {
    const base = "Hội Cựu Chiến Binh Việt Nam";
    document.title = title ? `${title} | ${base}` : base;
    if (description) {
      upsertMeta("description", description);
      upsertMeta("og:title", title, "property");
      upsertMeta("og:description", description, "property");
    }
    return () => {
      document.title = base;
    };
  }, [title, description]);

  return null;
}
