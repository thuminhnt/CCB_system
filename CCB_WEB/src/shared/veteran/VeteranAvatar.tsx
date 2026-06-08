import { User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/mediaUrl";

const SIZE_CLASS = {
  sm: "size-10 text-xs",
  md: "size-12 text-sm",
  lg: "size-16 text-base",
} as const;

type VeteranAvatarProps = {
  fullName: string;
  avatarUrl?: string | null;
  size?: keyof typeof SIZE_CLASS;
  className?: string;
};

function buildInitials(fullName: string) {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function VeteranAvatar({
  fullName,
  avatarUrl,
  size = "md",
  className,
}: VeteranAvatarProps) {
  const resolved = resolveMediaUrl(avatarUrl);

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted font-semibold text-muted-foreground",
        SIZE_CLASS[size],
        className
      )}
      aria-hidden={resolved ? undefined : true}
    >
      {resolved ? (
        <img src={resolved} alt="" className="size-full object-cover" />
      ) : buildInitials(fullName) ? (
        <span>{buildInitials(fullName)}</span>
      ) : (
        <UserIcon className="size-1/2" />
      )}
    </div>
  );
}
