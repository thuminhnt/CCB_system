import { useEffect, useMemo, useState } from "react";
import { FormField } from "@/features/admin/_shared/crud";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import {
  fetchHistoricalFiguresPage,
  type HistoricalFiguresQuery,
} from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
import { uploadMediaFile } from "@/shared/media/mediaService";
import { Button } from "@/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/select";
import { Spinner } from "@/ui/spinner";

type UploadMediaDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: File | null;
  initialEntityType?: "historical_event" | "historical_figure";
  initialEntityId?: string;
  onUploaded: () => Promise<void> | void;
};

const NONE = "__none__";

export function UploadMediaDialog({
  open,
  onOpenChange,
  file,
  initialEntityType,
  initialEntityId,
  onUploaded,
}: UploadMediaDialogProps) {
  const { t } = useI18n();
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [entityType, setEntityType] = useState<"historical_event" | "historical_figure">(
    initialEntityType ?? "historical_event"
  );
  const [eventId, setEventId] = useState<string>(NONE);
  const [figureId, setFigureId] = useState<string>(NONE);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEntityType(initialEntityType ?? "historical_event");
    if (initialEntityType === "historical_event") {
      setEventId(initialEntityId ?? NONE);
      setFigureId(NONE);
    } else if (initialEntityType === "historical_figure") {
      setEventId(NONE);
      setFigureId(initialEntityId ?? NONE);
    } else {
      setEventId(NONE);
      setFigureId(NONE);
    }
  }, [initialEntityId, initialEntityType, open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const figureQuery: HistoricalFiguresQuery = { page: 1, pageSize: 500 };
        const [eventPage, figurePage] = await Promise.all([
          fetchHistoricalEvents({ page: 1, pageSize: 500 }),
          fetchHistoricalFiguresPage(figureQuery),
        ]);
        if (cancelled) return;
        setEvents(eventPage.data);
        setFigures(figurePage.data);
      } catch (err: unknown) {
        if (!cancelled) {
          setEvents([]);
          setFigures([]);
          appToast.error(formatApiError(err, t, "media_library.upload_target_load_failed"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [open, t]);

  const figureOptions = useMemo(() => {
    if (eventId === NONE) return figures;
    return figures.filter((figure) => figure.historicalEventId === eventId);
  }, [eventId, figures]);

  useEffect(() => {
    if (entityType !== "historical_figure") return;
    if (figureId !== NONE && figureOptions.some((figure) => figure.id === figureId)) return;
    setFigureId(figureOptions[0]?.id ?? NONE);
  }, [entityType, figureId, figureOptions]);

  const handleSubmit = async () => {
    if (!file) return;

    if (entityType === "historical_event" && eventId === NONE) {
      appToast.error(t("media_library.assignment.select_event_required"));
      return;
    }

    if (entityType === "historical_figure" && figureId === NONE) {
      appToast.error(t("media_library.assignment.select_figure_required"));
      return;
    }

    setUploading(true);
    try {
      await uploadMediaFile(
        file,
        entityType,
        entityType === "historical_event" ? eventId : figureId
      );
      appToast.success(t("media_library.upload_success"));
      onOpenChange(false);
      await onUploaded();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "media_library.upload_failed"));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("media_library.upload_dialog_title")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/20 px-3 py-2 text-sm">
            <p className="font-medium text-foreground">{file?.name ?? "-"}</p>
            <p className="text-xs text-muted-foreground">
              {t("media_library.upload_target_hint")}
            </p>
          </div>

          <FormField label={t("media_library.assignment.entity_type")} htmlFor="upload-entity-type">
            <Select
              value={entityType}
              onValueChange={(value) =>
                setEntityType(value as "historical_event" | "historical_figure")
              }
            >
              <SelectTrigger id="upload-entity-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="historical_event">{t("entity_types.historical_event")}</SelectItem>
                <SelectItem value="historical_figure">{t("entity_types.historical_figure")}</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField label={t("historical_figures.filter_event")} htmlFor="upload-event">
            <Select value={eventId} onValueChange={setEventId} disabled={loading}>
              <SelectTrigger id="upload-event">
                <SelectValue placeholder={t("media_library.assignment.select_event")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>{t("media_library.assignment.select_event")}</SelectItem>
                {events.map((event) => (
                  <SelectItem key={event.id} value={event.id}>
                    {event.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          {entityType === "historical_figure" ? (
            <FormField label={t("entity_types.historical_figure")} htmlFor="upload-figure">
              <Select value={figureId} onValueChange={setFigureId} disabled={loading}>
                <SelectTrigger id="upload-figure">
                  <SelectValue placeholder={t("media_library.assignment.select_figure")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>{t("media_library.assignment.select_figure")}</SelectItem>
                  {figureOptions.map((figure) => (
                    <SelectItem key={figure.id} value={figure.id}>
                      {figure.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>
          ) : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={uploading}>
            {t("common.cancel")}
          </Button>
          <Button type="button" onClick={() => void handleSubmit()} disabled={uploading || loading || !file}>
            {uploading && <Spinner data-icon="inline-start" />}
            {uploading ? t("common.loading") : t("media_library.upload_submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
