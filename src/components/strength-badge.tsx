import { cn } from "@/lib/utils";
import type { Strength } from "@/lib/content";

export function StrengthBadge({
  strength,
  className,
}: {
  strength?: Strength;
  className?: string;
}) {
  if (!strength) return null;
  const filled = Math.round(Math.min(5, Math.max(0, strength.value)));
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.08em] text-muted",
        className,
      )}
      title={`Strength ${strength.label}`}
    >
      <span className="flex gap-[3px]" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-[7px] w-[7px] rounded-full",
              i < filled ? "bg-accent" : "bg-border-strong",
            )}
          />
        ))}
      </span>
      <span className="tabular-nums text-accent">{strength.label}</span>
    </span>
  );
}
