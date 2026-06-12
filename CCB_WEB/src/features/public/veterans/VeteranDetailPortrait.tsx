import { User } from "lucide-react";
import { resolveMediaUrl } from "@/lib/mediaUrl";

type VeteranDetailPortraitProps = {
  fullName: string;
  avatarUrl?: string | null;
  portraitAlt: string;
  statusBadge?: string;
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

export function VeteranDetailPortrait({
  fullName,
  avatarUrl,
  portraitAlt,
  statusBadge,
}: VeteranDetailPortraitProps) {
  const resolved = resolveMediaUrl(avatarUrl);
  const initials = buildInitials(fullName);

  return (
    <figure className="uc-veteran-masthead__portrait">
      <div className="uc-veteran-masthead__frame">
        {resolved ? (
          <img src={resolved} alt={portraitAlt} loading="eager" />
        ) : (
          <div className="uc-veteran-masthead__fallback" aria-hidden="true">
            {initials ? <span>{initials}</span> : <User className="size-10" strokeWidth={1.25} />}
          </div>
        )}
      </div>
      {statusBadge ? (
        <figcaption className="uc-veteran-masthead__badge">{statusBadge}</figcaption>
      ) : null}
    </figure>
  );
}
