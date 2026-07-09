import { RelatedContentPanel } from "@/features/admin/_shared/RelatedContentPanel";

type EntityFormExtensionsProps = {
  entityId: string | null;
  entityType:
    | "article"
    | "community_event"
    | "community_appeal"
    | "historical_event"
    | "historical_figure";
  relatedKind?: "article" | "historical_event";
};

export function EntityFormExtensions({
  entityId,
  entityType: _entityType,
  relatedKind,
}: EntityFormExtensionsProps) {
  if (!entityId) return null;

  return (
    <>
      {relatedKind ? (
        <RelatedContentPanel kind={relatedKind} entityId={entityId} />
      ) : null}
    </>
  );
}
