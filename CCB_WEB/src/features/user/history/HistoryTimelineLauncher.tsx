import { Calendar } from "lucide-react";
import { Button } from "@/ui/button";
import { useHistoryTimelineDrawer } from "@/features/user/history/historyTimelineDrawerContext";
import { useHistoryTimelineLauncherDrag } from "@/features/user/history/useHistoryTimelineLauncherDrag";
import { useI18n } from "@/i18n/I18nProvider";

const LAUNCHER_ESTIMATED_SIZE = { x: 168, y: 48 };

export function HistoryTimelineLauncher() {
  const { t } = useI18n();
  const { openDrawer } = useHistoryTimelineDrawer();
  const drag = useHistoryTimelineLauncherDrag({
    estimatedSize: LAUNCHER_ESTIMATED_SIZE,
  });
  return (
    <Button
      ref={drag.nodeRef}
      type="button"
      variant="ghost"
      className={[
        "uc-history-timeline-launcher",
        drag.dragging ? "uc-history-timeline-launcher--dragging" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ left: drag.position.x, top: drag.position.y }}
      aria-label={t("user_header.timeline_toggle")}
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.onPointerUp}
      onPointerCancel={drag.onPointerCancel}
      onClick={() => {
        if (drag.consumeMovedFlag()) return;
        openDrawer();
      }}
    >
      <Calendar className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
      <span className="uc-history-timeline-launcher__label">
        {t("user_history.timeline_label")}
      </span>
    </Button>
  );
}
