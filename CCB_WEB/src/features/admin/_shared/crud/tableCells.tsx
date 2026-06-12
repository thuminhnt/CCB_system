import { Badge } from "@/ui/badge";
import { resolveMediaUrl } from "@/lib/mediaUrl";
import { cn } from "@/lib/utils";

export const EMPTY_DASH = "—";

export function displayText(value?: string | number | null, fallback = EMPTY_DASH) {
  if (value === null || value === undefined || value === "") return fallback;
  return String(value);
}

type TableTextCellProps = {
  value?: string | number | null;
  className?: string;
  muted?: boolean;
  clamp?: boolean;
};

export function TableTextCell({
  value,
  className,
  muted = false,
  clamp = false,
}: TableTextCellProps) {
  return (
    <span
      className={cn(
        clamp && "line-clamp-2 max-w-[16rem] break-words",
        muted && "text-muted-foreground",
        className
      )}
    >
      {displayText(value)}
    </span>
  );
}

export function TableImageCell({ url }: { url?: string | null }) {
  const resolved = resolveMediaUrl(url);
  if (!resolved) return <span>{EMPTY_DASH}</span>;
  return (
    <img
      src={resolved}
      alt=""
      className="size-10 rounded object-cover"
      loading="lazy"
    />
  );
}

export function TableTagsCell({ tags }: { tags: string[] }) {
  if (tags.length === 0) return <span>{EMPTY_DASH}</span>;
  return (
    <div className="flex max-w-[14rem] flex-wrap gap-1">
      {tags.map((tag) => (
        <Badge key={tag} variant="outline" className="font-normal">
          {tag}
        </Badge>
      ))}
    </div>
  );
}
