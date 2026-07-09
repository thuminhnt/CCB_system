import { useEffect, useMemo, useState } from "react";
import { FormField } from "@/features/admin/_shared/crud";
import { fetchHistoricalEvents } from "@/features/admin/historical-events/historicalEventsService";
import type { HistoricalEvent } from "@/features/admin/historical-events/historicalEvent.types";
import {
  fetchHistoricalFiguresPage,
  type HistoricalFiguresQuery,
} from "@/features/admin/historical-figures/historicalFiguresService";
import type { HistoricalFigure } from "@/features/admin/historical-figures/historicalFigure.types";
import { assignMediaFile } from "@/shared/media/mediaService";
import type { MediaFile } from "@/shared/media/media.types";
import { useI18n } from "@/i18n/I18nProvider";
import { appToast } from "@/lib/appToast";
import { formatApiError } from "@/lib/apiError";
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

type AssignMediaDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: MediaFile | null;
  initialEntityType?: "historical_event" | "historical_figure";
  initialEntityId?: string;
  onAssigned: () => Promise<void> | void;
};

const NONE = "__none__";

export function AssignMediaDialog({
  open,
  onOpenChange,
  file,
  initialEntityType,
  initialEntityId,
  onAssigned,
}: AssignMediaDialogProps) {
  const { t } = useI18n();
  const [events, setEvents] = useState<HistoricalEvent[]>([]);
  const [figures, setFigures] = useState<HistoricalFigure[]>([]);
  const [entityType, setEntityType] = useState<"historical_event" | "historical_figure">(
    initialEntityType ?? "historical_event"
  );
  const [eventId, setEventId] = useState(NONE);
  const [entityId, setEntityId] = useState(NONE);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEntityType(initialEntityType ?? "historical_event");
    if (initialEntityType === "historical_event") {
      setEventId(initialEntityId ?? NONE);
      setEntityId(initialEntityId ?? NONE);
    } else if (initialEntityType === "historical_figure") {
      setEventId(NONE);
      setEntityId(initialEntityId ?? NONE);
    } else {
      setEventId(NONE);
      setEntityId(NONE);
    }
  }, [open, initialEntityId, initialEntityType]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const eventPromise = fetchHistoricalEvents({ page: 1, pageSize: 500 });
        const figureQuery: HistoricalFiguresQuery = { page: 1, pageSize: 500 };
        const figurePromise = fetchHistoricalFiguresPage(figureQuery);
        const [eventPage, figurePage] = await Promise.all([eventPromise, figurePromise]);
        if (cancelled) return;
        setEvents(eventPage.data);
        setFigures(figurePage.data);
      } catch (err: unknown) {
        if (!cancelled) {
          setEvents([]);
          setFigures([]);
          appToast.error(formatApiError(err, t, "media_library.assignment.load_failed"));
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
    if (entityType === "historical_event") {
      setEntityId(eventId);
      return;
    }

    if (entityId !== NONE && figureOptions.some((figure) => figure.id === entityId)) {
      return;
    }

    setEntityId(figureOptions[0]?.id ?? NONE);
  }, [entityId, entityType, eventId, figureOptions]);

  const handleSubmit = async () => {
    if (!file) return;
    if (entityType === "historical_event" && eventId === NONE) {
      appToast.error(t("media_library.assignment.select_event_required"));
      return;
    }
    if (entityType === "historical_figure" && entityId === NONE) {
      appToast.error(t("media_library.assignment.select_figure_required"));
      return;
    }

    setSubmitting(true);
    try {
      await assignMediaFile(file.id, {
        entityType,
        entityId: entityType === "historical_event" ? eventId : entityId,
      });
      appToast.success(t("media_library.assignment.success"));
      onOpenChange(false);
      await onAssigned();
    } catch (err: unknown) {
      appToast.error(formatApiError(err, t, "media_library.assignment.failed"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("media_library.assignment.title")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-lg border bg-muted/20 px-3 py-2 text-sm">
            <p className="font-medium text-foreground">{file?.originalName ?? "-"}</p>
            <p className="text-xs text-muted-foreground">
              {t("media_library.assignment.description")}
            </p>
          </div>

          <FormField label={t("media_library.assignment.entity_type")} htmlFor="assign-entity-type">
            <Select
              value={entityType}
              onValueChange={(value) =>
                setEntityType(value as "historical_event" | "historical_figure")
              }
            >
              <SelectTrigger id="assign-entity-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="historical_event">{t("entity_types.historical_event")}</SelectItem>
                <SelectItem value="historical_figure">{t("entity_types.historical_figure")}</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField label={t("historical_figures.filter_event")} htmlFor="assign-event">
            <Select value={eventId} onValueChange={setEventId} disabled={loading}>
              <SelectTrigger id="assign-event">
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
            <FormField label={t("entity_types.historical_figure")} htmlFor="assign-figure">
              <Select value={entityId} onValueChange={setEntityId} disabled={loading}>
                <SelectTrigger id="assign-figure">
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
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            {t("common.cancel")}
          </Button>
          <Button type="button" onClick={() => void handleSubmit()} disabled={submitting || loading || !file}>
            {submitting && <Spinner data-icon="inline-start" />}
            {submitting ? t("common.loading") : t("media_library.assignment.submit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
