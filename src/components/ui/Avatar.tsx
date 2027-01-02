import clsx from "clsx";
import type { FamilyMember } from "@/types";

const TONES = [
  "bg-shelf-accent-soft text-shelf-accent",
  "bg-shelf-clay-soft text-shelf-clay-ink",
  "bg-shelf-violet-soft text-shelf-violet",
  "bg-shelf-gold-soft text-shelf-gold",
  "bg-shelf-blue-soft text-shelf-blue",
];

const SIZES = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

function toneOf(seed: string): string {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return TONES[Math.abs(hash) % TONES.length];
}

export function Avatar({
  name,
  userId,
  size = "md",
  className,
}: {
  name: string;
  userId?: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={clsx(
        "grid shrink-0 place-items-center rounded-full font-bold ring-2 ring-shelf-card",
        SIZES[size],
        toneOf(userId ?? name),
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}

export function AvatarStack({
  members,
  max = 4,
}: {
  members: Pick<FamilyMember, "display_name" | "user_id">[];
  max?: number;
}) {
  const visible = members.slice(0, max);
  const rest = members.length - visible.length;

  return (
    <div className="flex items-center" aria-hidden="true">
      <div className="flex -space-x-2">
        {visible.map((member) => (
          <Avatar
            key={member.user_id}
            name={member.display_name}
            userId={member.user_id}
            size="sm"
          />
        ))}
      </div>
      {rest > 0 && (
        <span className="ml-2 text-xs font-semibold text-shelf-muted">
          +{rest}
        </span>
      )}
    </div>
  );
}
