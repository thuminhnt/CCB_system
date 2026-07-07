import { Calendar, X } from "lucide-react";
import type { ReactNode } from "react";
import { useHistoryTimelineDrawer } from "@/features/user/history/historyTimelineDrawerContext";
import { useI18n } from "@/i18n/I18nProvider";
import {
  Dialog,
  DialogClose,
  DialogPanelContent,
  DialogTitle,
} from "@/ui/dialog";

type HistoryTimelineDrawerProps = {
  children: ReactNode;
};

export function HistoryTimelineDrawer({ children }: HistoryTimelineDrawerProps) {
  const { t } = useI18n();
  const { open, setOpen } = useHistoryTimelineDrawer();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogPanelContent
        overlayClassName="uc-history-timeline-drawer__backdrop"
        className="uc-history-timeline-drawer__panel"
        aria-describedby={undefined}
        data-lenis-prevent
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <header className="uc-history-timeline-drawer__toolbar">
          <div className="uc-history-timeline-drawer__title">
            <Calendar
              className="uc-history-timeline-drawer__title-icon size-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden
            />
            <DialogTitle className="uc-history-timeline-drawer__title-text">
              {t("user_history.timeline_label")}
            </DialogTitle>
          </div>
          <DialogClose asChild>
            <button
              type="button"
              className="uc-history-timeline-drawer__close"
              aria-label={t("common.close")}
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </DialogClose>
        </header>
        <div className="uc-history-timeline-drawer__body ccb-scroll">{children}</div>
      </DialogPanelContent>
    </Dialog>
  );
}
