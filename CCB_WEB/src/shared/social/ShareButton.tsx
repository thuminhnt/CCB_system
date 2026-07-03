import { Share2 } from "lucide-react";
import { Button } from "@/ui/button";
import { appToast } from "@/lib/appToast";
import { useI18n } from "@/i18n/I18nProvider";

type ShareButtonProps = {
  title: string;
  text?: string;
  /** URL tuyệt đối; mặc định window.location.href. */
  url?: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon" | "icon-sm";
  className?: string;
  label?: string;
};

export function ShareButton({
  title,
  text,
  url,
  variant = "outline",
  size = "sm",
  className,
  label,
}: ShareButtonProps) {
  const { t } = useI18n();
  const shareUrl =
    url ?? (typeof window !== "undefined" ? window.location.href : "");

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text: text ?? title, url: shareUrl });
        return;
      } catch (err) {
        // User cancelled the share sheet — do nothing.
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      appToast.success(t("common.share_copied"));
    } catch {
      appToast.error(t("common.share_failed"));
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      onClick={() => void handleShare()}
    >
      <Share2 data-icon="inline-start" className="size-4" />
      {label ?? t("common.share")}
    </Button>
  );
}
