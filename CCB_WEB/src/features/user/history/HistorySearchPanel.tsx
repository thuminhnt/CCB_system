import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Filter, Search } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import { useUserSidebarData } from "@/features/user/_shared/shell/useUserSidebarData";

export function HistorySearchPanel() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loading, periods, tags } = useUserSidebarData();

  const [keyword, setKeyword] = useState(searchParams.get("keyword") ?? "");
  const [periodId, setPeriodId] = useState<string | null>(
    searchParams.get("periodId")
  );
  const [tagId, setTagId] = useState<string | null>(searchParams.get("tagId"));

  const resolveChipLabel = useMemo(
    () => (chip: { id: string | null; label: string }) =>
      chip.label === "all" ? t("user_sidebar.filter_all") : chip.label,
    [t]
  );

  const applyFilters = () => {
    const params = new URLSearchParams();
    const trimmed = keyword.trim();
    if (trimmed) params.set("keyword", trimmed);
    if (periodId) params.set("periodId", periodId);
    if (tagId) params.set("tagId", tagId);
    const qs = params.toString();
    navigate(qs ? `/history?${qs}` : "/history");
  };

  return (
    <section className="rounded-2xl border border-brand-red/15 bg-white p-4">
      <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-red">
        {t("user_sidebar.search_section")}
      </h2>
      <form
        className="relative mt-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          applyFilters();
        }}
      >
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-brand-brown/40"
            strokeWidth={1.75}
          />
          <input
            type="search"
            className="w-full rounded-lg border border-brand-red/20 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-red/50"
            placeholder={t("user_sidebar.search_placeholder")}
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-brand-red px-4 py-2 text-sm font-medium text-brand-cream"
        >
          <Filter className="size-3.5" strokeWidth={1.75} />
          {t("user_sidebar.search_button")}
        </button>
      </form>

      {loading ? (
        <p className="mt-4 text-sm text-brand-brown/60">{t("common.loading")}</p>
      ) : (
        <>
          <FilterChipGroup
            label={t("user_sidebar.period_label")}
            chips={periods}
            activeId={periodId}
            onChange={setPeriodId}
            resolveLabel={resolveChipLabel}
          />
          <FilterChipGroup
            label={t("user_sidebar.event_label")}
            chips={tags}
            activeId={tagId}
            onChange={setTagId}
            resolveLabel={resolveChipLabel}
          />
        </>
      )}
    </section>
  );
}

function FilterChipGroup({
  label,
  chips,
  activeId,
  onChange,
  resolveLabel,
}: {
  label: string;
  chips: { id: string | null; label: string }[];
  activeId: string | null;
  onChange: (id: string | null) => void;
  resolveLabel: (chip: { id: string | null; label: string }) => string;
}) {
  return (
    <div className="mt-4">
      <p className="text-[10px] font-medium uppercase tracking-wider text-brand-brown/60">
        {label}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip.id ?? "all"}
            type="button"
            className={
              activeId === chip.id
                ? "rounded-lg bg-brand-gold px-2.5 py-1 text-[11px] font-medium text-brand-red-dark"
                : "rounded-lg bg-brand-cream px-2.5 py-1 text-[11px] font-medium text-brand-brown/70 ring-1 ring-brand-red/10"
            }
            onClick={() => onChange(chip.id)}
          >
            {resolveLabel(chip)}
          </button>
        ))}
      </div>
    </div>
  );
}
