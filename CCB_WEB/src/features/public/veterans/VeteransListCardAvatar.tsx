import type { Veteran } from "@/features/admin/veterans/veteran.types";

export function VeteransListCardAvatar({ veteran }: { veteran: Veteran }) {
  const initials = veteran.fullName
    .split(" ")
    .slice(-2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  if (veteran.avatarUrl) {
    return (
      <img src={veteran.avatarUrl} alt={veteran.fullName} className="size-full object-cover" />
    );
  }

  return <span className="text-sm font-semibold">{initials}</span>;
}
