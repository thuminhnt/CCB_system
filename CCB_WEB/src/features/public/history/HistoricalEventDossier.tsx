import { ChevronRight } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";

type HistoricalEventDossierProps = {
  figureCount: number;
  imageCount: number;
  documentCount: number;
  videoCount: number;
  hasStory: boolean;
  hasFigures: boolean;
  hasMedia: boolean;
  hasRelated: boolean;
};

type NavItem = {
  id: string;
  label: string;
  count?: number;
};

export function HistoricalEventDossier({
  figureCount,
  imageCount,
  documentCount,
  videoCount,
  hasStory,
  hasFigures,
  hasMedia,
  hasRelated,
}: HistoricalEventDossierProps) {
  const { t } = useI18n();

  const navItems: NavItem[] = [];
  if (hasStory) {
    navItems.push({ id: "he-story", label: t("public.history.context") });
  }
  if (hasFigures) {
    navItems.push({ id: "he-figures", label: t("public.history.figures"), count: figureCount });
  }
  if (hasMedia) {
    navItems.push({
      id: "he-media",
      label: t("public.history.resources"),
      count: imageCount + videoCount + documentCount,
    });
  }
  if (hasRelated) {
    navItems.push({ id: "he-related", label: t("public.history.related") });
  }

  const stats = [
    { value: figureCount, label: t("public.history.figures") },
    { value: imageCount, label: t("public.history.resources_images") },
    { value: videoCount, label: t("public.history.resources_videos") },
    { value: documentCount, label: t("public.history.resources_documents") },
  ]
    .filter((item) => item.value > 0)
    .slice(0, 3);

  if (stats.length === 0 && navItems.length === 0) {
    return null;
  }

  return (
    <aside className="uc-he-dossier" aria-label={t("public.history.sidebar_meta")}>
      <p className="uc-he-dossier__title">{t("public.history.sidebar_meta")}</p>

      {stats.length > 0 ? (
        <div className="uc-he-dossier__stats">
          {stats.map((stat) => (
            <div key={stat.label} className="uc-he-dossier__stat">
              <span className="uc-he-dossier__stat-value">{stat.value}</span>
              <span className="uc-he-dossier__stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      ) : null}

      {navItems.length > 0 ? (
        <nav className="uc-he-dossier__nav" aria-label={t("public.history.detail_quick_nav")}>
          <p className="uc-he-dossier__nav-label">{t("public.history.detail_quick_nav")}</p>
          {navItems.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="uc-he-dossier__nav-link">
              <span>{item.label}</span>
              <span className="flex items-center gap-0.5">
                {item.count != null ? (
                  <span className="text-xs tabular-nums text-muted-foreground">{item.count}</span>
                ) : null}
                <ChevronRight className="size-3.5 shrink-0 opacity-60" strokeWidth={1.75} />
              </span>
            </a>
          ))}
        </nav>
      ) : null}
    </aside>
  );
}
