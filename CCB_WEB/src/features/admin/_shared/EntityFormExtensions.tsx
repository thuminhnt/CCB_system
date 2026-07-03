import { useState } from "react";
import { RelatedContentPanel } from "@/features/admin/_shared/RelatedContentPanel";
import { MediaPickerDialog } from "@/shared/media/MediaPickerDialog";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";

type EntityFormExtensionsProps = {
  entityId: string | null;
  entityType: "article" | "community_event" | "community_appeal" | "historical_event";
  relatedKind?: "article" | "historical_event";
};

export function EntityFormExtensions({
  entityId,
  entityType,
  relatedKind,
}: EntityFormExtensionsProps) {
  const { t } = useI18n();
  const [mediaOpen, setMediaOpen] = useState(false);

  if (!entityId) return null;

  return (
    <>
      <div className="flex flex-wrap gap-2 border-t pt-4">
        <Button type="button" variant="outline" size="sm" onClick={() => setMediaOpen(true)}>
          {t("media_picker.open")}
        </Button>
      </div>
      {relatedKind ? (
        <RelatedContentPanel kind={relatedKind} entityId={entityId} />
      ) : null}
      <MediaPickerDialog
        open={mediaOpen}
        onOpenChange={setMediaOpen}
        entityType={entityType}
        entityId={entityId}
      />
    </>
  );
}
