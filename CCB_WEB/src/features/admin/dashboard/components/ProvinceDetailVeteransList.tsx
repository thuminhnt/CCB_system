import { Building2, MapPin, UserRound } from "lucide-react";
import type { ProvinceDetailPanelProps } from "@/features/admin/dashboard/components/provinceDetailPanel.types";
import { formatProvinceYearRange } from "@/features/admin/dashboard/components/provinceDetailPanel.utils";

type ProvinceDetailVeteransListProps = Pick<
  ProvinceDetailPanelProps,
  "metric" | "detail" | "labels"
>;

export function ProvinceDetailVeteransList({
  metric,
  detail,
  labels,
}: ProvinceDetailVeteransListProps) {
  if (!detail || detail.veterans.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{labels.empty}</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {detail.veterans.map((veteran) => (
        <li key={veteran.id} className="rounded-lg border bg-muted/20 p-3">
          <p className="inline-flex items-center gap-1.5 font-medium">
            <UserRound className="size-3.5 shrink-0 text-muted-foreground" />
            {veteran.fullName}
          </p>
          {metric === "hometown" && veteran.hometown ? (
            <p className="mt-1 text-sm text-muted-foreground">
              {labels.hometown}: {veteran.hometown}
            </p>
          ) : null}
          {metric === "unit" && veteran.serviceRecords.length > 0 ? (
            <ul className="mt-2 flex flex-col gap-2">
              {veteran.serviceRecords.map((record) => (
                <li
                  key={record.id}
                  className="rounded-md border bg-background/60 px-2.5 py-2 text-sm"
                >
                  <div className="flex flex-col gap-1 text-muted-foreground">
                    {record.unitName ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="size-3 shrink-0" />
                        {labels.unit}: {record.unitName}
                      </span>
                    ) : null}
                    {record.regionName ? (
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-3 shrink-0" />
                        {labels.region}: {record.regionName}
                      </span>
                    ) : null}
                    {record.periodName ? (
                      <span>
                        {labels.period}: {record.periodName}
                      </span>
                    ) : null}
                    <span>
                      {labels.years}: {formatProvinceYearRange(record.startYear, record.endYear)}
                    </span>
                    {record.roleTitle ? (
                      <span>
                        {labels.role}: {record.roleTitle}
                      </span>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
