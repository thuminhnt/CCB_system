import { useCallback, useMemo } from "react";
import { useListStatusFromUrl } from "@/features/admin/_shared/crud/useListStatusFromUrl";
import { useConnectionsList } from "@/features/admin/connections/useConnectionsList";
import { CONNECTION_STATUSES } from "@/features/admin/connections/connection.types";
import { connectionStatusLabel } from "@/features/admin/connections/connectionsPageLabels";
import { useI18n } from "@/i18n/I18nProvider";
import { formatLocaleDateTime } from "@/lib/formatLocaleDate";

export function useConnectionsPage() {
  const { t, locale } = useI18n();
  const list = useConnectionsList();
  useListStatusFromUrl(list, CONNECTION_STATUSES);

  const formatDate = useCallback(
    (iso: string) => formatLocaleDateTime(iso, locale),
    [locale]
  );

  const filterOptions = useMemo(
    () =>
      CONNECTION_STATUSES.map((s) => ({
        value: s,
        label: connectionStatusLabel(t, s),
      })),
    [t]
  );

  return {
    t,
    list,
    filterOptions,
    formatDate,
  };
}
