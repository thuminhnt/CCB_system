import { Link } from "react-router-dom";
import type { Veteran } from "@/features/admin/veterans/veteran.types";
import type { VeteranServiceLine } from "@/shared/veteran/mapVeteranServiceLines";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type VeteransGlassCardProps = {
  veteran: Veteran;
  serviceLines?: VeteranServiceLine[];
  deceasedLabel: string;
};

function buildInitials(fullName: string): string {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function VeteransGlassCard({
  veteran,
  serviceLines,
  deceasedLabel,
}: VeteransGlassCardProps) {
  const avatarUrl = resolveMediaUrl(veteran.avatarUrl);
  const initials = buildInitials(veteran.fullName);
  const yearLine = veteran.birthYear
    ? `${veteran.birthYear}${veteran.deathYear ? ` — ${veteran.deathYear}` : ""}`
    : null;

  return (
    <Link to={`/veterans/${veteran.id}`} className="uc-veteran-card" data-reveal>
      <div className="uc-veteran-card__media">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" loading="lazy" />
        ) : (
          <div className="uc-veteran-card__fallback" aria-hidden="true">
            {initials}
          </div>
        )}
        <div className="uc-veteran-card__scrim" aria-hidden="true" />
      </div>

      {veteran.status === "deceased" ? (
        <span className="uc-veteran-card__badge">{deceasedLabel}</span>
      ) : null}

      <div className="uc-veteran-card__glass">
        <p className="uc-veteran-card__name">{veteran.fullName}</p>
        {veteran.hometown ? <p className="uc-veteran-card__meta">{veteran.hometown}</p> : null}
        {yearLine ? <p className="uc-veteran-card__years">{yearLine}</p> : null}
        {serviceLines && serviceLines.length > 0 ? (
          <ul className="uc-veteran-card__service">
            {serviceLines.slice(0, 2).map((line) => (
              <li key={line.id}>
                {[line.label, line.years].filter(Boolean).join(" · ")}
              </li>
            ))}
          </ul>
        ) : veteran.achievements ? (
          <ul className="uc-veteran-card__service">
            <li>{veteran.achievements}</li>
          </ul>
        ) : null}
      </div>
    </Link>
  );
}
