import { useCallback, useEffect, useState } from "react";
import { createConnection } from "@/features/admin/connections/connectionsService";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import { fetchVeteranSuggestions } from "@/features/admin/veterans/veteransService";
import { Button } from "@/ui/button";
import { useI18n } from "@/i18n/I18nProvider";
import { formatApiError } from "@/lib/apiError";
import { appToast } from "@/lib/appToast";

type ConnectionSuggestionsPanelProps = {
  veteranId: string | null;
  onConnectionCreated?: () => void;
};

export function ConnectionSuggestionsPanel({
  veteranId,
  onConnectionCreated,
}: ConnectionSuggestionsPanelProps) {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Veteran[]>([]);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!veteranId) {
      setSuggestions([]);
      return;
    }
    setLoading(true);
    try {
      const list = await fetchVeteranSuggestions(veteranId);
      setSuggestions(list);
    } catch (e: unknown) {
      setSuggestions([]);
      appToast.error(formatApiError(e, t, "connections.suggestions.load_failed"));
    } finally {
      setLoading(false);
    }
  }, [t, veteranId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleConnect = async (target: Veteran) => {
    if (!veteranId) return;
    setConnectingId(target.id);
    try {
      await createConnection({
        veteranId1: veteranId,
        veteranId2: target.id,
        connectionType: "unit",
      });
      appToast.success("connections.suggestions.create_success");
      onConnectionCreated?.();
      await load();
    } catch (e: unknown) {
      appToast.error(formatApiError(e, t, "connections.suggestions.create_failed"));
    } finally {
      setConnectingId(null);
    }
  };

  if (!veteranId) return null;

  return (
    <div className="mt-6 rounded-lg border bg-muted/20 p-4">
      <h3 className="text-sm font-semibold">{t("connections.suggestions.title")}</h3>
      <p className="mt-1 text-xs text-muted-foreground">
        {t("connections.suggestions.description")}
      </p>
      {loading ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("common.loading")}</p>
      ) : suggestions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          {t("connections.suggestions.empty")}
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {suggestions.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2"
            >
              <span className="min-w-0 truncate text-sm font-medium">{item.fullName}</span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={connectingId === item.id}
                onClick={() => void handleConnect(item)}
              >
                {t("connections.suggestions.connect")}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
